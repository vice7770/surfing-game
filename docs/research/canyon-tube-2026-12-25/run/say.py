import json,sys
t=json.load(open(sys.argv[1]+'/track.json')); p=dict(l.strip().split('=',1) for l in open(sys.argv[1]+'/params.txt')); h=3.11; XF=float(p['XF'])
if 't_vertical' not in t: print(p['name'],t.get('error')); sys.exit()
z=lambda x:(x-XF)*h-150
ft=[r for r in t['track'] if r['x']<XF+16.5]; f=ft[-1] if ft else None
print(p['name'],'| at the step foot: crest',f and round(f['y']*h,2),'low',f and round(f['trough']*h,2),'front',f and round(f['angle']),'deg | upright' if t['vertical_found'] else 'deg | NEVER upright, steepest','t',round(t['t_vertical'],2),'z',round(z(t['x_vertical']),1),'depth',round(t['depth_vertical_m'],2),'m, wave',round((t['crest_at_vertical_h0']-t['trough_at_vertical_h0'])*h,2),'m (low',round(t['trough_at_vertical_h0']*h,2),') lands',t['t_touchdown'] and round((t['t_touchdown']-t['t_vertical'])*.563,2),'s later',t.get('note',''),t['suggest'])
print('    crest by z:',' '.join(f"{z(r['x']):.0f}:{(r['y']-r['trough'])*h:.2f}/{r['angle']:.0f}" for r in t['track'][::12] if z(r['x'])>-155))
