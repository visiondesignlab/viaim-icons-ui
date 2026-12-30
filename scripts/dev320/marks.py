"""Rebuild identity marks as small, curved tone regions with one shared optical box."""
import cv2
import numpy as np
from PIL import Image

def redraw(folder, r, curve):
    img=Image.open(folder/r['J']).convert('RGBA')
    pngs=sorted((folder/r['H']).glob('*.png'),key=lambda p:('dark' not in p.stem.lower(),p.stat().st_size),reverse=True)
    if pngs and 'appiconset' not in r['H']:img=Image.open(pngs[0]).convert('RGBA')
    size=160
    img.thumbnail((384,384))
    img=img.resize((max(5,round(img.width*size/max(img.size))),max(5,round(img.height*size/max(img.size)))),Image.Resampling.LANCZOS)
    rgba=np.asarray(img);mask=rgba[:,:,3]>=100
    ys,xs=np.where(mask)
    if not len(xs):raise ValueError('empty identity '+r['C'])
    offset=np.array([np.mean([xs.min(),xs.max()]),np.mean([ys.min(),ys.max()])])
    scale=20/max(np.ptp(ys)+1,np.ptp(xs)+1)
    def path_for(region):
        contours,_=cv2.findContours(np.uint8(region)*255,cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
        paths=[]
        for contour in contours:
            if cv2.contourArea(contour)*scale**2<.11:continue
            pts=cv2.approxPolyDP(contour,max(.52,.105/scale),True).reshape(-1,2)
            if len(pts)>2:paths.append(curve((pts-offset)*scale+12))
        return ''.join(paths)
    # Quantize only painted pixels. A transparent area must never become a brand counter.
    rgb=rgba[:,:,:3][mask]
    sample=Image.fromarray(rgb.reshape((-1,1,3))).quantize(colors=5,method=Image.Quantize.MEDIANCUT)
    ids=np.asarray(sample).reshape(-1);palette=np.asarray(sample.getpalette(),dtype=float).reshape(-1,3)
    groups=[]
    for index in sorted(np.unique(ids),key=lambda x:sum(ids==x),reverse=True):
        nearest=next((g for g in groups if np.linalg.norm(g['color']-palette[index])<64),None)
        if nearest:nearest['ids'].append(index)
        else:groups.append(dict(ids=[index],color=palette[index]))
    groups=[g for g in groups if np.isin(ids,g['ids']).mean()>.01]
    if not groups:raise ValueError(r['C'])
    def luminance(g):return float(np.dot(g['color'],[.2126,.7152,.0722]))
    ordered=sorted(groups,key=luminance)
    tiled=bool(mask.mean()>.87)
    base=groups[0]
    def tone(g):
        if len(ordered)==1:return 0.
        if g is base and tiled:
            return .89 if luminance(g)>196 else .05
        if tiled and len(ordered)==2:return .05 if luminance(base)>196 else .95
        return .04+.88*ordered.index(g)/(len(ordered)-1)
    # Prefer a smooth drawn tile for opaque square bitmaps. Keep the exact silhouette for free marks.
    outer=path_for(mask)
    if tiled and .95<img.width/img.height<1.05:
        outer='M6 2H18Q22 2 22 6V18Q22 22 18 22H6Q2 22 2 18V6Q2 2 6 2Z'
    result=[{'d':outer,'tone':round(tone(base),2),'tile':tiled}]
    for g in groups[1:]:
        region=mask.copy();region[mask]=np.isin(ids,g['ids']);d=path_for(region)
        if d:result.append({'d':d,'tone':round(tone(g),2)})
    return result
