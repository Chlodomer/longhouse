"""Position, look angles, horizontal field of view and exposure, in seconds."""
import sys, math
shots=[
[(0,13.3,3.3,1.32,-54,6,80,.72),
 (3,9.8,-4.96,1.51,-41,3,82,.73),
 (5.6,6.44,-9.26,1.44,-13,-4,82,.85),
 (7,4.73,-9.98,1.35,-1,-7,86,1.22),
 (7.95,3.72,-9.98,1.3,-19,-8,90,2.15),
 (8.85,3.18,-10.56,1.32,-42,-7,90,3.75),
 (9.95,2.99,-11.55,1.39,-22,-5,90,5.2),
 (11.25,1.81,-11.91,1.47,29,-4,89,6.35),
 (12.85,.44,-10.99,1.51,71,-5,86,6.6),
 (14,.08,-9.79,1.48,87,-8,82,5.4),
 (16.4,-.21,-7.35,1.29,93,-12,78,4.35),
 (19,-.94,-5.71,.91,122,-18,70,3.3)],
[(19,.08,-2.27,1.13,-91,-22,74,3.5),
 (21,1.14,-4.26,1.25,-102,-4,83,4.6),
 (23.5,.18,-7.35,1.57,-92,5,88,6.4),
 (26,.01,-10.68,1.5,-89,2,89,7.8),
 (28.5,.12,-14.05,1.31,-73,-5,88,9.4),
 (31,.39,-16.69,1.26,-61,-7,82,10.8),
 (34,.38,-19.72,1.6,-91,6,81,9.25),
 (37,.05,-22.38,1.52,-91,1,73,7.7)]]
def pose(t):
    s=next((s for s in shots if t<s[-1][0]),shots[-1])
    i=next((i for i in range(len(s)-1) if t<=s[i+1][0]),len(s)-2)
    a,b=s[i:i+2]
    prev,nxt=s[max(0,i-1)],s[min(i+2,len(s)-1)]
    h=b[0]-a[0]
    u=(t-a[0])/h
    def interp(k):
        l=(b[k]-prev[k])/(b[0]-prev[0])
        r=(nxt[k]-a[k])/(nxt[0]-a[0])
        return a[k]+(b[k]-a[k])*u*u*(3-2*u)+h*u*(1-u)*(l*(1-u)-r*u)
    x,y,z,yaw,pitch,fov,exp=map(interp,range(1,8))
    yaw,pitch=map(math.radians,[yaw,pitch])
    return [x,y,z,t,-math.cos(yaw),math.sin(yaw),math.tan(pitch),math.tan(math.radians(fov/2)),exp]
def camera(t):
    a=pose(t)
    b=pose(t+1/60)
    print(*a,*(b[k]-a[k] for k in [0,1,2,4,5,6]))
if __name__=='__main__':
    for t in (map(float,sys.argv[1:]) if len(sys.argv)>1 else (i/24 for i in range(37*24))):camera(t)
