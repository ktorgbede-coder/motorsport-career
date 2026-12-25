from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
L={'up':['both hands on the wheel, 4th','hand closes on the lever','engine in 5th, hand closed','lever pulled BACK','lever home, hand closed','hand opens','on the way back','on the wheel, 5th'],'dn':['both hands on the wheel, 6th','hand closes on the lever','lever pushed FORWARD, 5th','hand waits on the lever','4th in, hand still there','hand waits on the lever','3rd in','on the wheel, 3rd']}
for n in L:
    S=Image.new('RGB',(4*560,2*420))
    for i in range(8):
        try:im=Image.open(f'{n}{i}.jpg')
        except Exception:continue
        d=ImageDraw.Draw(im);d.rectangle((0,0,560,28),fill=(0,0,0));d.text((8,4),f'{i+1}  '+L[n][i],font=f,fill=(255,255,255));S.paste(im,(i%4*560,i//4*420))
    S.save(f'strip_{n}.jpg',quality=90)
