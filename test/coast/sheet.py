from PIL import Image
d='/home/user/game/test/coast/'
v=['grid','air','Main_straight','Turn_3_exit','Turn_6_head_on','grid_r']
S=Image.new('RGB',(1600,450*6))
for i,n in enumerate(v):
  for j,t in enumerate(['brisa','valdoro']):
    S.paste(Image.open(f'{d}six_{t}_{n}.png').convert('RGB').resize((800,450),Image.LANCZOS),(800*j,450*i))
S.save('/home/user/game/test/world/out/brisa_vs_valdoro.png')
