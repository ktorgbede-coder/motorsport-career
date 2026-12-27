p='/home/user/game/car8town/js/venues/castel.js';s=open(p).read()
if 'ct_rub' not in s:
    i=s.index('textures:[')+len('textures:[')
    s=s[:i]+"['ct_rub','castel_rub_c.jpg',1,1],['ct_rub_n','castel_rub_n.jpg',0,1],['ct_ash','castel_ash_c.jpg',1,1],['ct_ash_n','castel_ash_n.jpg',0,1],['ct_pla','castel_pla_c.jpg',1,1],['ct_roof','coast_roof_c.jpg',1,1],['ct_roof_n','castel_roof_n.jpg',0,1],['ct_pave','castel_pave_c.jpg',1,1],\n    "+s[i:]
    open(p,'w').write(s);print('added')
