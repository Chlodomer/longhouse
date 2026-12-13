import bpy as b
from mathutils import Vector as V
class Choice(b.types.Operator):
 bl_idname="house.choose"
 bl_label="Show this view"
 idx:b.props.IntProperty()
 def execute(self,c):
  c.window.scene=sorted(b.data.scenes,key=lambda s:s.name)[self.idx]
  return {'FINISHED'}
class Look(b.types.Operator):
 bl_idname='house.look'
 bl_label='Change viewpoint'
 idx:b.props.IntProperty()
 def execute(self,c):
  r=c.space_data.region_3d
  if self.idx==2:
   c.scene.camera=b.data.objects['Inside'];r.view_perspective='CAMERA';r.view_camera_zoom=14
  else:
   c.scene.camera=b.data.objects['Overview'];r.view_perspective='ORTHO';r.view_location=(0,-15,2.25);r.view_distance=24
   r.view_rotation=V((-36,20,-22) if self.idx==0 else (0,0,-1)).to_track_quat('-Z','Y')
   if self.idx==1:r.view_rotation.rotate(__import__('mathutils').Euler((0,0,1.570796)))
  return {'FINISHED'}
class H12(b.types.Panel):
 bl_idname='VIEW3D_PT_house12'
 bl_label='Feddersen Wierde   /   12'
 bl_space_type='VIEW_3D'
 bl_region_type='UI'
 bl_category='House 12'
 def draw(self,c):
  l=self.layout;sh=c.space_data.shading
  row=l.row(align=True)
  for k,v in [('MATERIAL','Natural'),('OBJECT','Scholars')]:
   op=row.operator('wm.context_set_enum',text=v,depress=sh.color_type==k);op.data_path='space_data.shading.color_type';op.value=v
  row=l.row(align=True)
  for i,t in enumerate(['Reset','Plan','Inside']):row.operator('house.look',text=t).idx=i
  def pair(i,t,j,u):
   row=l.row(align=True)
   for n,a in [(i,t),(j,u)]:row.operator('house.choose',text=a,depress=c.scene.name.startswith('%02d'%n)).idx=n
  l.label(text='House and excavation')
  pair(1,'Exterior',0,'Open side');pair(2,'Roof off',4,'Floor plan');pair(3,'Traces',5,'Frame')
  l.label(text='Peel layers   /   eye = visible')
  for k in c.view_layer.layer_collection.children:
   if k.name.startswith(('Wall','Thatch','Rafters','LT •','Principal','Oak posts','Partitions','Stalls','Loft')):
    l.prop(k,'hide_viewport',text=k.name,icon='HIDE_ON' if k.hide_viewport else 'HIDE_OFF',toggle=True)
  l.label(text='Compare structures')
  pair(5,'LT  Tofting',6,'NL  Nielsen');pair(8,'BAU  Earlier',9,'NAS  Revised')
  pair(10,'KA  Ties',11,'KB  Braces')
  l.label(text='Beck et al.   /   Lejre')
  pair(12,'10  Gables',13,'17  Ridge');pair(14,'Low loft',15,'High loft')
  l.label(text='Schuster   /   roof ends')
  for i in range(3):pair(16+2*i,str(i+3)+'  Closed',17+2*i,str(i+3)+'  Open')
  l.label(text='Source colours')
  seen=set()
  for ob in sorted(c.scene.objects,key=lambda o:o.name):
   if 'Source' in ob and ob['Colour'] not in seen:
    seen.add(ob['Colour']);row=l.row();row.enabled=False;row.prop(ob,'color',text='');row.label(text=ob.name.split(' |')[0]+'  '+ob['Colour'])
for cls in [Choice,Look,H12]:b.utils.register_class(cls)
def show():
 for a in b.context.screen.areas:
  if a.type=='VIEW_3D':
   a.spaces.active.show_region_ui=True
   reg=next(r for r in a.regions if r.type=='UI')
   try:reg.active_panel_category='House 12'
   except:pass
 return None
b.app.timers.register(show,first_interval=.75)
b.app.timers.register(lambda: show(),first_interval=2.1)
