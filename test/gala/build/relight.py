# after a small change of the table: takes the light over from the last bake by the nearest point, and calms the light on the large flat walls
import numpy as np;from scipy.spatial import cKDTree
T='/home/user/game/test/gala/tmp/'
for i in(0,1):
    a=np.load(T+f'old_table{i}.npz');b=np.load(T+f'table{i}.npz');l=np.load(T+f'old_table{i}_light.npy');d,j=cKDTree(np.c_[a['v'],a['n']*.012]).query(np.c_[b['v'],b['n']*.012],k=3);w=1/(d+1e-4);np.save(T+f'table{i}_light.npy',(l[j]*(w/w.sum(1,keepdims=True))[...,None]).sum(1));print(i,len(b['v']),len(b['f']))
