# where the round tables stand: rows that open towards the stage, an aisle down the middle
TABLES=[]
for r,(z,xs) in enumerate([(6.6,(2.75,6.4,10.0)),(10.2,(2.55,6.1,9.7)),(13.8,(2.75,6.4,10.0)),(17.4,(2.55,6.1,9.7)),(21.0,(2.75,6.4,10.0))]):
    for x in xs:
        for s in(1,-1):TABLES.append((s*x,z+(-.0045*x*x if r<2 else 0)))
