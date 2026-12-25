"""collect.py : every run's numbers in one small file, results.json."""
import json,glob,os
R=os.path.dirname(os.path.abspath(__file__)); out={}
for f in sorted(glob.glob(R+'/runs/*_plunge.json')):
    n=os.path.basename(f)[:-12]; q=json.load(open(f)); p=dict(l.strip().split('=',1) for l in open(f'{R}/runs/{n}/params.txt')); t=json.load(open(f'{R}/runs/{n}/track.json')); z=lambda x:round((x-float(p['XF']))*3.11-150,1); a,b=q.get('at_vertical'),q.get('pre_touchdown')
    if not a or not b: out[n]='broke too early, no lip that could be measured'; continue
    r=lambda v:v if v is None else round(v,3)
    out[n]=dict(cells_cm=round(48*311/2**int(p['level']),1),start_height_m=r(float(p['H_over_h0'])*3.11),upright_height_m=r(a['H_m']),upright_z_m=z(t['x_vertical']),depth_there_m=r(t['depth_vertical_m']),upright_to_landing_s=r(b['open_s']),hollow_long_m=r(b['tube_L_m']),hollow_short_m=r(b['tube_W_m']),hollow_area_m2=r(b['tube_m2']),area_over_height2=r(b['tube_m2']/a['H_m']**2),tilt_deg=r(b['tilt_deg']),lip_m=r(b['lip_m']))
json.dump(out,open(R+'/results.json','w'),indent=1); [print(k,v) for k,v in out.items()]
