import Foundation

var tipus: String  = "skandi"
print("típus: \(tipus)")
var huzas: Int = 13
print("húzás: \(huzas)")
var ismetles: Int = 210
print("ismétlkés: \(ismetles)")
print("\n")


func random_egeszek_duplikatum_nelkul(szam:Int, also_hatar:Int, felso_hatar:Int) -> Array<Int> {
    var eredmeny:[Int] = []
    var valasztott = 0
    var tartalmazza = false
    for i in 0..<szam {
        while true {
            valasztott = Int.random(in: also_hatar..<felso_hatar+1)
            tartalmazza = (eredmeny.contains(valasztott))
           //print("tartalmazza? : \(tartalmazza)")
                if !(tartalmazza) {
                    break
                }
        }
        //print("Választott: \(valasztott)")
        eredmeny.append(valasztott)

    }
    eredmeny.sort()
    return eredmeny
}

func lotto(tipus: String, ismetles:Int) -> (szamok: Array<Int>, potszamok: Array<Int>) {
    var szamok:[Int] = []
    var potszamok:[Int] = []

    var szam = 0, also_hatar=0, felso_hatar = 0, potszam = 0, potszam_also_hatar = 0, potszam_felso_hatar = 0

    switch tipus {
        case "ötös":
            szam = 5
            also_hatar = 1
            felso_hatar = 90
            potszam = 0
        case "eurojackpot":
            szam = 5
            also_hatar = 1
            felso_hatar = 50
            potszam = 2
            potszam_also_hatar = 1
            potszam_felso_hatar = 12
        case "hatos":
            szam = 6
            also_hatar = 1
            felso_hatar = 45
            potszam = 0
        case "skandi":
            szam = 7
            also_hatar = 1
            felso_hatar = 35
            potszam = 0
        case "euromillions":
            szam = 5
            also_hatar = 1
            felso_hatar = 50
            potszam = 2
            potszam_also_hatar = 1
            potszam_felso_hatar = 12
        case "lotto":
            szam = 6
            also_hatar = 1
            felso_hatar = 59
            potszam = 0
        case "life":
            szam = 5
            also_hatar = 1
            felso_hatar = 47
            potszam = 1
            potszam_also_hatar = 1
            potszam_felso_hatar = 10
        default:
            print("Ilyen lotto nincs: \(tipus)")
    }

    print("szám: \(szam)")
    print("Felső határs: \(felso_hatar)")
    print("Pótszám: \(potszam)")
    print("Pótszám felső határs: \(potszam_felso_hatar)")
    print("\n")
    for l in 0..<huzas {
        for k in 0..<ismetles {

            szamok = random_egeszek_duplikatum_nelkul(szam: szam,also_hatar: also_hatar, felso_hatar:felso_hatar)
            

            if potszam != 0 {
               potszamok = random_egeszek_duplikatum_nelkul(szam: potszam,also_hatar: potszam_also_hatar, felso_hatar:potszam_felso_hatar)
              
            }
        }
        print("számok \(l + 1): \(szamok)")
        print("pótszámok \(l + 1): \(potszamok)")
        
    }
    return (szamok,potszamok)

}

print(lotto(tipus: tipus, ismetles: ismetles))
//print(random_egeszek_duplikatum_nelkul(szam: szam,also_hatar: 0, felso_hatar:felso_hatar))
