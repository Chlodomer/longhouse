"""Build the film's geometry from the viewer export. Units are metres, Z is up."""
import numpy as np
import gzip, json, sys
from pathlib import Path
src = Path(__file__).resolve().parent.parent / 'viewer'
materials = 'floor mud reed wood twig dark ash clay grass straw'.split()
faces = []
def add(tri, mat, shade):
    tri = np.asarray(tri, 'f').reshape(-1,3,3)
    a = np.zeros((len(tri),3,4), 'f')
    a[:,:,:3] = tri
    a[:,0,3] = materials.index(mat)
    a[:,1,3] = shade
    faces.append(a)

with gzip.open(src/'mesh.gz') as mesh:
    for label,_,_,_,_,scenes,n,_,name in json.loads((src/'info.json').read_text())[1]:
        v = np.frombuffer(mesh.read(n*18),'<i2').reshape(n,3,3)/1000
        shade = np.frombuffer(mesh.read(n),'u1')
        if 1 not in scenes or label=='Ground': continue
        add(v[:,:,[2,0,1]]-[0,15,0],name.split(' • ')[-1],shade*.09+.86)
add([[[-600,-600,0],[600,-600,0],[600,600,0]], [[-600,-600,0],[600,600,0],[-600,600,0]]], 'floor',1)
rng = np.random.default_rng(756)
rand = rng.random
# Tufts around a worn approach and a scatter of straw on the earth.
for x0,x1,y0,y1,num in [(3.87,24,-41,13,76000),(-12,-3.8,-25,5,6000),(-6,9,-40,-30.15,4200),(-8,14,.25,14,5000)]:
    x,y = rng.uniform(x0,x1,num),rng.uniform(y0,y1,num)
    patch = np.sin(x*2+y)*np.sin(y*2-x*.4)*.35+.55
    size = (.17+.47*rand(num))*patch*np.clip((abs(y+10-.128*(x-4)*np.maximum(x-4,0))-.43-rand(num)*.55)*2,0,1)
    use = size>.012
    def tuft(a): return np.repeat(a[use],7)
    size,x,y = map(tuft,[size,x,y])
    n=len(size)
    base=np.stack([x+.12*rand(n),y+.12*rand(n),rand(n)*-.012],axis=1)
    tip=base+np.stack([size*(rand(n)-.35),size*(rand(n)-.5),size*(.35+.8*rand(n))],axis=1)
    width=np.stack([.014*(rand(n)-.5),.014*(rand(n)-.5),np.zeros(n)],axis=1)
    add(np.stack([base-width,base+width,tip],axis=1),'grass',.5+rand(n))
for j in range(2):
    n=26000
    x,y = rng.uniform(-3.55,6,n),rng.uniform(-29.9,0,n)
    keep=(rand(n)<np.where((abs(x)>1.7)&(y<-12.7),.98,.06))&(x*x+(y+4.3)**2>.35)
    x,y=x[keep],y[keep]
    n=len(x)
    base=np.stack([x,y,.003+.006*rand(n)],axis=1)
    a=6.28*rand(n)
    vec=np.stack([np.cos(a),np.sin(a),np.zeros(n)],axis=1)
    side=np.stack([np.sin(a),-np.cos(a),rand(n)*1.2],axis=1)
    add(np.stack([base,base+side*.008,base+vec*rand((n,1))*.24],axis=1),'straw',.25+rand(n))
np.concatenate(faces).tofile(sys.argv[1])
