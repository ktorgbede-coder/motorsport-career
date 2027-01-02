import bpy,sys,numpy as np
o=sys.argv[1];i=bpy.data.images.load(o+'/env.exr');a=np.empty(i.size[0]*i.size[1]*4,np.float32);i.pixels.foreach_get(a);np.save(o+'/env.npy',a.reshape(i.size[1],i.size[0],4)[::-1,:,:3])
