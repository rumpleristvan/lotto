import random
def random_egeszek_duplikatum_nelkul(szam, also_hatar, felso_hatar):
    eredmeny = []
    rng = random.Random()
    for i in range(szam):
        while True:
            valasztott = rng.randrange(also_hatar, felso_hatar)
            if valasztott not in eredmeny:
                break
        eredmeny.append(valasztott)
    return eredmeny
def lotto(tipus, huzas, ismetles ):
        if tipus == "ötös":
            szam = 5
            also_hatar = 1
            felso_hatar = 90
            potszam = 0
        elif tipus == "eurojackpot":
            szam = 5
            also_hatar = 1
            felso_hatar = 50
            potszam = 2
            potszam_also_hatar = 1
            potszam_felso_hatar = 12
        elif tipus == "hatos":
            szam = 6
            also_hatar = 1
            felso_hatar = 45
            potszam = 0
        elif tipus == "skandi":
            szam = 7
            also_hatar = 1
            felso_hatar = 35
            potszam = 0
        elif tipus == "euromillions":
            szam = 5
            also_hatar = 1
            felso_hatar = 50
            potszam = 2
            potszam_also_hatar = 1
            potszam_felso_hatar = 12
        elif tipus == "lotto":
            szam = 6
            also_hatar = 1
            felso_hatar = 59
            potszam = 0
        elif tipus == "life":
            szam = 5
            also_hatar = 1
            felso_hatar = 47
            potszam = 1
            potszam_also_hatar = 1
            potszam_felso_hatar = 10
        else:
            print("Ilyen lottó nincs: {0}".format(tipus))
            quit()
        for i in range(huzas):
            rng = random.Random()
            #ismetles = rng.randrange(1, ismetles +1)
            for j in range(ismetles):
                szamok = random_egeszek_duplikatum_nelkul(szam, also_hatar, felso_hatar + 1)
                #print("{0}.: {1}".format(j + 1, szamok))
                if potszam != 0:
                    potszamok = random_egeszek_duplikatum_nelkul(potszam, potszam_also_hatar, potszam_felso_hatar + 1)
                    #print("{0}.: {1}".format(j + 1, potszamok))
            szamok =list(szamok)
            szamok.sort()
            # print("ismétlés: {0}".format(ismetles))
            #print("\n")
            print("{0}.: {1}".format(i+1,szamok))
            if potszam != 0:
                potszamok = list(potszamok)
                potszamok.sort()
                print("{0}.: {1}".format(i + 1, potszamok))
            #print("\n")

tipus = str(input("Add meg a lottó típusát (ötös, eurojackpot, hatos, skandi, putto, euromillions, lotto, life ) : "))
huzas = int(input("Add meg hány szelvény legyen generálva: "))
ismetles = int(input("Add meg hányadok ismétlés legyen a kihúzott számok: "))
lotto(tipus,huzas,ismetles)