"""Optical layout and shadow-free flat colour planes on the shared 24-unit master."""
from functools import lru_cache
import math
import numpy as np
from shapely import affinity
from shapely.geometry import LineString, Polygon, GeometryCollection, box
from shapely.ops import unary_union
from svgpathtools import parse_path
from svgpathtools.parser import parse_transform

@lru_cache(maxsize=16384)
def contours(d):
    result=[]
    for path in parse_path(d).continuous_subpaths():
        if not len(path):continue
        points=[(path.start.real,path.start.imag)]
        for seg in path:
            steps=max(1,min(100,math.ceil(seg.length()/.32))) if type(seg).__name__!='Line' else 1
            for j in range(1,steps+1):
                v=seg.point(j/steps);points.append((v.real,v.imag))
        if len(points)>1:result.append(points)
    return result

def position(g,tf):
    if not tf:return g
    m=parse_transform(tf)
    return affinity.affine_transform(g,[m[0,0],m[0,1],m[1,0],m[1,1],m[0,2],m[1,2]])

def center_path(layer,fill=False):
    pieces=[]
    for pts in contours(layer['d']):
        if fill and len(pts)>2:
            p=Polygon(pts)
            if not p.is_valid:p=p.buffer(0)
        else:p=LineString(pts)
        pieces.append(p)
    result=GeometryCollection()
    if fill:
        for p in pieces:result=result.symmetric_difference(p)
    elif pieces:result=unary_union(pieces)
    return position(result,layer.get('tf'))

def scale_around_origin(g,k):
    return affinity.scale(g,xfact=k,yfact=k,origin=(0,0))

def fit_badge(layers,d,kind,weight):
    # Reserve space for the entire moving silhouette at the heaviest supported stroke.
    badge=center_path({'d':d},kind=='solid').convex_hull
    x0,y0,x1,y1=badge.bounds
    dx=22.15-x1;dy=22.15-y1
    badge=affinity.translate(badge,dx,dy)
    envelope=badge.union(affinity.translate(badge,yoff=-.65)).convex_hull
    hull=unary_union([center_path(l) for l in layers if not l.get('ghost')]).convex_hull
    # Bounds come from the paths, not the nominal 24-unit box. This preserves wide and tall silhouettes.
    clearance=max(1.5,float(weight))+.95
    if float(weight)>=2.5:clearance=3.95
    for k in (.86,.84,.82,.80,.78,.76,.74,.72,.70,.68,.66,.64,.62,.60,.58,.55,.52,.49,.46):
        obj=scale_around_origin(hull,k)
        tx=2-obj.bounds[0];ty=2-obj.bounds[1]
        placed=affinity.translate(obj,tx,ty)
        if placed.distance(envelope)>=clearance:break
    else:raise ValueError('Badge cannot fit without overlap')
    # Tighten naturally narrow silhouettes (ears, phones, vertical controls) to the same optical gap.
    inward=0
    for inset in np.arange(.25,3.51,.25):
        if placed.distance(affinity.translate(envelope,-inset,-inset))<clearance:break
        inward=inset
    else:inward=3.5
    dx-=inward;dy-=inward
    for l in layers:
        l['tf']=f'translate({tx:.4f} {ty:.4f}) scale({k}) '+l.get('tf','')
        l['sc']=k*l.get('sc',1)
    return dict(d=d,k=kind,key='accent',part='accent',lit=True,tf=f'translate({dx:.4f} {dy:.4f})')

def svg_path(g):
    def ring(r):
        xy=list(r.coords)[:-1]
        return 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in xy)+'Z'
    if g.is_empty:return ''
    if g.geom_type=='Polygon':
        if g.area<.018:return ''
        return ring(g.exterior)+''.join(ring(h) for h in g.interiors)
    if hasattr(g,'geoms'):return ''.join(svg_path(piece) for piece in g.geoms)
    return ''

def painted_planes(parts,key):
    visible=[p for p in parts if not p.get('ghost')]
    objects=[]
    for index,p in enumerate(visible):
        role=p['k'];shell=role=='shell'
        if role=='line':
            pen=1.95
            if 'format-' in key and index==len(visible)-1:pen=1.05
            geom=center_path(p).buffer(pen/2,quad_segs=6)
        else:
            geom=center_path(p,True)
            if geom.is_empty or geom.area<.02:geom=center_path(p).buffer(.85)
        if shell and (key.startswith('battery-') or key.startswith('widget-battery-')) and index==0:
            geom=geom.boundary.buffer(.9)
        if p.get('gap') or p.get('occ') or p.get('cutD') or p.get('cut'):
            if p.get('cutD'):cut=center_path({**p,'d':p['cutD']},True)
            elif p.get('cut'):cut=center_path(p['cut']).buffer(p['cut']['w']/2)
            else:cut=geom.buffer(.85)
            objects=[(s.difference(cut) if part!=p['part'] else s,t,part) for s,t,part in objects]
        tone=0 if p['key']=='accent' or index else 1
        if index and shell and any(i[1]==0 for i in objects):tone=1
        if index and shell and 'on' in p:tone=0
        if geom.area>.015:
            for prior, prior_tone, _ in reversed(objects):
                if geom.intersection(prior).area > geom.area*.55:
                    tone=1-prior_tone
                    break
        objects.append((geom,tone,p.get('part','#'+str(index))))
    if key.endswith('selected') and objects:
        g,t,part=objects[0]
        if visible[0]['k']=='line':
            face=center_path(visible[0],True)
            if face.area>4:objects[0]=(g.union(face),0,part)
        else:objects[0]=(g,0,part)
        for j in range(1,len(objects)):
            obj,t,part=objects[j]
            if part!='accent':objects[j]=(obj,1,part)
    # A single continuous silhouette gets a second face inside its boundary.
    # The division is internal so it never reads as a cast shadow or a duplicate edge.
    if objects and len({t for g,t,p in objects if not g.is_empty})==1:
        g,t,p=objects[0];x0,y0,x1,y1=g.bounds
        if g.is_empty:return []
        if key.split('+')[0] in ('circle','square','stop') and not '+' in key:
            g=g.boundary.buffer(.95)
        if key.startswith('arrow-') and 'left' in key:face=box(x0-1,y0-1,x0+(x1-x0)*.39,y1+1)
        elif key.startswith('arrow-') and 'right' in key:face=box(x0+(x1-x0)*.61,y0-1,x1+1,y1+1)
        else:face=box(x0-1,y0+(y1-y0)*.58,x1+1,y1+1)
        objects[:1]=[(g,1,p),(g.intersection(face),0,p)]
    result=[]
    for g,t,part in objects:
        d=svg_path(g.simplify(.035,preserve_topology=True))
        if d:result.append({'d':d,'tone':t,'part':part})
    return result

def identity_design(parts):
    """Retain the identifying strokes of multicolour app marks on a transparent outline."""
    base=parts[0]
    objects=[center_path(p,True) for p in parts]
    layers=[]
    if base.get('tile'):
        layers.append(dict(k='shell',d=base['d'],key='frame',part='frame'))
        # The colours with the strongest separation from the app background carry its sign.
        contrast=[abs(p['tone']-base['tone']) for p in parts[1:]]
        for i,(p,dist) in enumerate(zip(parts[1:],contrast)):
            if dist>=max(contrast,default=0)*.42:
                layers.append(dict(k='solid',d=p['d'],key=f'logo{i}',part=f'logo{i}',lit=dist<max(contrast)*.82))
    else:
        # Delicate wordmarks stay readable as solid strokes. Large simple shapes get a contour.
        mass=objects[0].area/max(objects[0].length,.01)
        contour=mass>1.65 and len(parts)<=2
        layers.append(dict(k='shell' if contour else 'solid',d=base['d'],key='mark',part='mark',lit=len(parts)>1))
        if contour or len(parts)>1:
            for i,p in enumerate(parts[1:]):
                layers.append(dict(k='solid',d=p['d'],key=f'detail{i}',part=f'detail{i}',gap=not contour))
    tones=[p['tone'] for p in parts]
    if max(tones)-min(tones)>.12:
        split=(min(tones)+max(tones))/2
        faces=[{'d':p['d'],'tone':int(p['tone']>split),'part':f'logo{i}'} for i,p in enumerate(parts)]
    else:
        faces=painted_planes([{'d':base['d'],'k':'solid','key':'mark','part':'mark'}],'brand')
    return layers,faces

def native_color_planes(raw,parts,selected=False):
    """Redraw the 16-grid two-tone construction on the master keyline, including its cutouts."""
    objects=[]
    def shape(p):
        if p.get('sw'):return center_path(p).buffer(p['sw']/2,quad_segs=7)
        return center_path(p,True)
    for item in raw['layers']:
        name=str(item['n'])
        if name[:1] in ('c','a') and name[1:].isdigit():continue
        g=shape(item)
        if item.get('clip'):g=g.intersection(center_path({'d':item['clip']},True))
        for hole in item.get('cut',[]):g=g.difference(shape(hole))
        if g.is_empty:continue
        if item.get('gap'):
            cut=g.buffer(item['gap'])
            objects=[(obj.difference(cut) if part!=item['part'] else obj,t,part) for obj,t,part in objects]
        tone=int(item.get('tone')=='b')
        objects.append((g,1-tone if selected else tone,item['part']))
    if not objects:return []
    front=next((p for p in parts if p['key']=='accent'),None)
    body=unary_union([center_path(p) for p in parts if not p.get('ghost') and p is not front])
    bx,by,ex,ey=body.bounds
    union=unary_union([g for g,_,_ in objects]);x,y,u,v=union.bounds
    # A single horizontal/vertical stroke still has painted thickness.
    bw=max(ex-bx,2);bh=max(ey-by,2)
    scale=min((bw+1)/(u-x),(bh+1)/(v-y))
    scale=min(scale,21/max(u-x,v-y))
    cx=(bx+ex)/2;cy=(by+ey)/2
    def fitted(g,k):
        return affinity.translate(scale_around_origin(g,k),cx-(x+u)*k/2,cy-(y+v)*k/2)
    if front:
        accent=center_path(front,front['k']=='solid')
        if front['k']!='solid':accent=accent.buffer(.975)
        safe=accent.union(affinity.translate(accent,yoff=-.65)).convex_hull
        for _ in range(14):
            if fitted(union,scale).distance(safe)>=1.05:break
            scale*=.97
    output=[{'d':svg_path(fitted(g,scale).simplify(.025,preserve_topology=True)),'tone':t,'part':str(part)} for g,t,part in objects]
    if front:output.append({'d':svg_path(accent),'tone':0,'part':'accent'})
    return [p for p in output if p['d']]
