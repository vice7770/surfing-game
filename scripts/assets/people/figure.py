"""A surfer's body as the clothes and the hair see it: points, faces, weights and poses, from a plain GLB in Blender."""
import math

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

PREFIX = "mixamorig:"


class Figure:
    """Blender axes: x to the surfer's left, -y forward, z up, metres."""

    def __init__(self, path, body="LOD0"):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=path)
        self.objects = [o for o in bpy.data.objects if o not in before]
        self.rig = next(o for o in self.objects if o.type == "ARMATURE")
        self.body = next(o for o in self.objects if o.type == "MESH" and o.name.split(".")[0] == body)
        for o in list(self.objects):
            if o.name.startswith("Icosphere"):
                self.objects.remove(o)
                bpy.data.objects.remove(o)
        mesh = self.body.data
        self.rest = self.points()
        mesh.calc_loop_triangles()
        self.tris = np.array([t.vertices[:] for t in mesh.loop_triangles])
        self.bones = [g.name for g in self.body.vertex_groups]
        self.weights = np.zeros((len(mesh.vertices), len(self.bones)))
        for v in mesh.vertices:
            for g in v.groups:
                self.weights[v.index, g.group] = g.weight
        self.weights /= np.maximum(self.weights.sum(1, keepdims=True), 1e-9)
        # glTF splits a vertex at a UV seam: which points are one point of the surface.
        _, self.weld = np.unique(self.rest.round(5), axis=0, return_inverse=True)

    def joint(self, name):
        bone = self.rig.data.bones[PREFIX + name]
        return np.array(self.rig.matrix_world @ bone.head_local)

    def part(self, *names):
        """Each point's share of weight on bones whose name contains one of `names`."""
        pick = [i for i, b in enumerate(self.bones) if any(n in b for n in names)]
        return self.weights[:, pick].sum(1)

    def points(self):
        bpy.context.view_layer.update()
        evaluated = self.body.evaluated_get(bpy.context.evaluated_depsgraph_get())
        mesh = evaluated.to_mesh()
        flat = np.empty(len(mesh.vertices) * 3)
        mesh.vertices.foreach_get("co", flat)
        evaluated.to_mesh_clear()
        m = np.array(evaluated.matrix_world)
        return flat.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]

    def pose(self, turns, move=None):
        """`turns`: bone -> (x, y, z) degrees about the world's axes at rest, parents first. `move`: hips, metres."""
        for b in self.rig.pose.bones:
            b.matrix_basis = Matrix()
        world = self.rig.matrix_world.to_3x3().normalized()
        for name, (x, y, z) in turns.items():
            b = self.rig.pose.bones[PREFIX + name]
            axes = world @ b.bone.matrix_local.to_3x3()
            turn = Matrix.Rotation(math.radians(z), 3, "Z") @ Matrix.Rotation(math.radians(y), 3, "Y") @ Matrix.Rotation(math.radians(x), 3, "X")
            b.matrix_basis = (axes.inverted() @ turn @ axes).to_4x4()
        if move is not None:
            b = self.rig.pose.bones[PREFIX + "Hips"]
            axes = world @ b.bone.matrix_local.to_3x3()
            scale = self.rig.matrix_world.to_scale().x
            b.matrix_basis = Matrix.Translation(axes.inverted() @ Vector(move) / scale) @ b.matrix_basis
        bpy.context.view_layer.update()

    def locals_of(self, moves):
        """A pose of the game (how every bone moved from its rest) as each bone's own turn."""
        for b in self.rig.pose.bones:
            b.matrix_basis = Matrix()
        for b in self.rig.data.bones:
            name = b.name.replace(PREFIX, "")
            if name in moves:
                self.rig.pose.bones[b.name].matrix = Matrix(moves[name]) @ b.matrix_local
                bpy.context.view_layer.update()
        return {b.name: b.matrix_basis.copy() for b in self.rig.pose.bones}

    def part_way(self, turns, share):
        for name, m in turns.items():
            place, turn, size = m.decompose()
            self.rig.pose.bones[name].matrix_basis = Matrix.LocRotScale(place * share, Quaternion().slerp(turn, share), Vector((1, 1, 1)).lerp(size, share))
        bpy.context.view_layer.update()

    def flexion(self, side):
        """Degrees that a thigh is bent forward from standing, against the hips."""
        hips, leg = (Matrix(self.moved(n)).to_3x3().normalized() for n in ("Hips", side + "UpLeg"))
        return (hips.inverted() @ leg).to_quaternion().angle * 180 / math.pi

    def moved(self, name):
        """How the pose moves a bone's surroundings, as a 4x4 matrix in world axes."""
        b = self.rig.pose.bones[name if name.startswith(PREFIX) else PREFIX + name]
        w = self.rig.matrix_world
        return np.array(w @ b.matrix @ b.bone.matrix_local.inverted() @ w.inverted())

    def carry(self, points, weights):
        """Moves rest-pose points with the pose, as the game's skinning does."""
        m = np.einsum("vb,bij->vij", weights, np.array([self.moved(b) for b in self.bones]))
        return np.einsum("vij,vj->vi", m[:, :3, :3], points) + m[:, :3, 3]

    def unpose(self, points, weights):
        """Carries points that lie on the posed body back to the rest pose."""
        m = np.einsum("vb,bij->vij", weights, np.array([self.moved(b) for b in self.bones]))
        return np.linalg.solve(m[:, :3, :3], (points - m[:, :3, 3])[:, :, None])[:, :, 0]

    def tree(self, points, keep=None):
        tris = self.tris if keep is None else self.tris[keep[self.tris].all(1)]
        return BVHTree.FromPolygons(points.tolist(), tris.tolist(), all_triangles=True), tris


def section(points, tris, axis, at):
    """Where the surface's edges cross the plane axis = at."""
    edges = np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])
    a, b = points[edges[:, 0]], points[edges[:, 1]]
    cross = (a[:, axis] - at) * (b[:, axis] - at) < 0
    a, b = a[cross], b[cross]
    t = ((at - a[:, axis]) / (b[:, axis] - a[:, axis]))[:, None]
    return a + t * (b - a)


def hull(p):
    """Convex hull of 2D points, counter-clockwise."""
    p = np.array(sorted(map(tuple, np.asarray(p).round(6))))
    def half(q):
        out = []
        for a in q:
            while len(out) > 1 and (out[-1][0] - out[-2][0]) * (a[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (a[0] - out[-2][0]) <= 0:
                out.pop()
            out.append(a)
        return out
    lower, upper = half(p), half(p[::-1])
    return np.array(lower[:-1] + upper[:-1])


def around(polygon, start, count):
    """`count` points at equal steps along a closed polygon, from the crossing nearest the direction `start` of its centre."""
    centre = polygon.mean(0)
    closed = np.vstack([polygon, polygon[:1]])
    step = np.linalg.norm(np.diff(closed, axis=0), axis=1)
    at = np.concatenate([[0], np.cumsum(step)])
    fine = np.linspace(0, at[-1], 721)[:-1]
    p = np.stack([np.interp(fine, at, closed[:, k]) for k in (0, 1)], 1)
    away = p - centre
    first = np.argmax(away @ np.asarray(start) / np.linalg.norm(away, axis=1))
    s = (fine[first] + np.linspace(0, at[-1], count + 1)[:-1]) % at[-1]
    return np.stack([np.interp(s, at, closed[:, k]) for k in (0, 1)], 1), at[-1]
