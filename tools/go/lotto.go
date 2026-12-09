package main

import (
	"fmt"
	"math/rand"
	"sort"
	"time"
)

func init() {
	rand.Seed(time.Now().UnixNano())
}

func inArray(val int, inarr []int) bool {
	exists := false

	for v := 0; v < len(inarr); v++ {
		//fmt.Println("val: ", val)
		//fmt.Println("inarr: ", inarr[v])
		if val == inarr[v] {
			exists = true
		}
	}

	return exists
}

func rangeInt(min int, max int, n int) []int {
	arr := make([]int, n)
	//fmt.Println(arr)
	//fmt.Println(len(arr))

	var r, valasztott int
	var voltmar bool = true
	for r = 0; r <= n-1; r++ {
		for voltmar {
			//valasztott = rand.Intn(max) + min
			valasztott = rand.Intn(max-min+1) + min
			//fmt.Println("választott: ", valasztott)
			voltmar = inArray(valasztott, arr)
			//fmt.Println("voltmár: ", voltmar)
			if !(voltmar) {
				arr[r] = valasztott

			}
		}
		//fmt.Println(arr)
		voltmar = true
	}
	return arr
}

func main() {
	ismetles := 588
	huzas := 13
	var szamok []int
	var potszamok []int

	fmt.Println("ismétlés: ", ismetles)
	fmt.Println("húzas: ", huzas)

	for j := 0; j < huzas; j++ {
		for i := 0; i < ismetles; i++ {
			szamok = rangeInt(1, 50, 5)
			potszamok = rangeInt(1, 12, 2)
		}
		sort.Ints(szamok)
		fmt.Println(j+1, ": ", szamok)
		sort.Ints(potszamok)
		fmt.Println(potszamok)
	}
}
