import bpy as b,numpy as np,gzip,json
L=[];scenes=sorted(b.data.scenes,key=lambda s:s.name)
with gzip.open('mesh.gz','wb',compresslevel=4) as f:
 for o in b.data.objects:
  if o.type!='MESH':continue
  m=o.data
  v=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',v);v=v.reshape(-1,3)@np.array(o.matrix_world)[:3,:3].T+np.array(o.matrix_world)[:3,3]
  v=v[:,[1,2,0]]+[15,0,0];n=len(m.loop_triangles)
  t=np.empty(n*3,'i');m.loop_triangles.foreach_get('vertices',t)
  i=np.empty(n,'i');m.loop_triangles.foreach_get('material_index',i)
  pal=np.array([list(a.diffuse_color[:3]) for a in m.materials])
  f.write(np.rint(v[t]*1000).astype('<i2').tobytes());f.write(i.astype('u1').tobytes())
  k=o.users_collection[0].name;label=o.name.split(' | ')[1].split(' • ')[0] if k in ['Floor plan','Remains'] else k
  L.append([label,o.name.split(' ')[0],o['Source'],o['Status'],o['Colour'],[j for j,s in enumerate(scenes) if o.name in s.objects],n,pal.tolist(),o.name])
  print(label,n)
json.dump([[s.name for s in scenes],L],open('info.json','w'),ensure_ascii=False)
