// bbdc-road-ground-truth.js — generated from the three ground-truth checks on the rebuilt road network (8 Dec 2026).
// Every item sits on a real edge of the network: { a, b, t } = fraction t along the edge a -> b; side 1 = left of a -> b.
window.BBDC_GROUND_TRUTH = {
  "meta": {
    "generated": "8 Dec 2026, on the network rebuilt from OSM centre lines",
    "checks": [
      "Check 1: Singapore LTA DataMall GIS layers (Sep-Nov 2026): bus stops, humps, speed strips, painted words, raised crossings, school zones, speed-limit and give-way signs, overhead bridges",
      "Check 2: OpenStreetMap geometry (downloaded 8 Dec 2026): road centre lines the network is built on",
      "Check 3: 36 Google Street View spot checks (mostly Jul 2024): cameras, covered linkway and street-name signs kept from the earlier hand list"
    ]
  },
  "busStops": [
    {
      "a": "TWLN_W1",
      "b": "TWLN_W2",
      "t": 0.133,
      "side": -1,
      "code": "44411",
      "desc": "Blk 108"
    },
    {
      "a": "TWLN_SE",
      "b": "TWLN_E1",
      "t": 0.016,
      "side": -1,
      "code": "44421",
      "desc": "Blk 25"
    },
    {
      "a": "TWLN_E3",
      "b": "TWLN_NE",
      "t": 0.509,
      "side": -1,
      "code": "44439",
      "desc": "Blk 9"
    },
    {
      "a": "J_CCKA1_AVE6",
      "b": "J_AVE6_AVE5",
      "t": 0.442,
      "side": 1,
      "code": "44599",
      "desc": "Bet Blks 801B/801C"
    },
    {
      "a": "B_CCKA7_1",
      "b": "B_CCKA7_2",
      "t": 0.849,
      "side": -1,
      "code": "44871",
      "desc": "Blk 810 CP"
    },
    {
      "a": "B_CCKA7_1",
      "b": "B_CCKA7_2",
      "t": 0.759,
      "side": 1,
      "code": "44879",
      "desc": "Opp Blk 810 CP"
    },
    {
      "a": "B_GROVE_4",
      "b": "PED_GROVE",
      "t": 0.37,
      "side": 1,
      "code": "44891",
      "desc": "APSN"
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.88,
      "side": -1,
      "code": "44899",
      "desc": "Opp APSN"
    },
    {
      "a": "PED_AVE2_E",
      "b": "B_AVE2_1",
      "t": 0.214,
      "side": -1,
      "code": "43471",
      "desc": "Blk 306"
    },
    {
      "a": "J_AVE2_AVE5",
      "b": "PED_AVE2_E",
      "t": 0.881,
      "side": 1,
      "code": "43479",
      "desc": "Opp Blk 305"
    },
    {
      "a": "PED_AVE2_W",
      "b": "B_AVE2_4",
      "t": 0.587,
      "side": -1,
      "code": "43481",
      "desc": "Blk 315"
    },
    {
      "a": "PED_AVE2_W",
      "b": "B_AVE2_4",
      "t": 0.072,
      "side": 1,
      "code": "43489",
      "desc": "Opp Blk 315"
    },
    {
      "a": "PED_AVE4",
      "b": "J_AVE7_AVE4",
      "t": 0.304,
      "side": -1,
      "code": "43491",
      "desc": "Blk 331"
    },
    {
      "a": "M_AVE4",
      "b": "B_AVE4_3",
      "t": 0.953,
      "side": 1,
      "code": "43499",
      "desc": "Blk 419"
    },
    {
      "a": "BBDC",
      "b": "B_AVE5_1",
      "t": 0.529,
      "side": -1,
      "code": "43521",
      "desc": "Bt Batok Driving Ctr"
    },
    {
      "a": "BBDC",
      "b": "B_AVE5_1",
      "t": 0.466,
      "side": 1,
      "code": "43529",
      "desc": "Opp Bt Batok Driving Ctr"
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_AVE5_MRT",
      "t": 0.777,
      "side": -1,
      "code": "43571",
      "desc": "Opp Bt Gombak Stn"
    },
    {
      "a": "PED_AVE5_MRT",
      "b": "B_AVE5_3",
      "t": 0.521,
      "side": 1,
      "code": "43579",
      "desc": "Bt Gombak Stn"
    },
    {
      "a": "J_AVE5_ST34",
      "b": "AVE5_CURVE",
      "t": 0.64,
      "side": -1,
      "code": "43581",
      "desc": "Blk 347"
    },
    {
      "a": "J_AVE5_ST34",
      "b": "AVE5_CURVE",
      "t": 0.766,
      "side": 1,
      "code": "43589",
      "desc": "Opp Blk 347"
    },
    {
      "a": "B_AVE5_6",
      "b": "J_AVE5_ST51",
      "t": 0.098,
      "side": -1,
      "code": "43601",
      "desc": "Opp Blk 532"
    },
    {
      "a": "B_AVE5_5",
      "b": "B_AVE5_6",
      "t": 0.034,
      "side": -1,
      "code": "43609",
      "desc": "Blk 531"
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.414,
      "side": 1,
      "code": "43641",
      "desc": "Opp HomeTeamNS"
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.277,
      "side": -1,
      "code": "43649",
      "desc": "HomeTeamNS"
    },
    {
      "a": "PED_ST34_STANTHONY",
      "b": "J_ST34_ST32",
      "t": 0.433,
      "side": -1,
      "code": "43659",
      "desc": "St. Anthony's Pr Sch"
    },
    {
      "a": "J_BB_AVE7",
      "b": "B_AVE7_1",
      "t": 0.825,
      "side": -1,
      "code": "43669",
      "desc": "Blk 406"
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_BBRD_6",
      "t": 0.69,
      "side": 1,
      "code": "43671",
      "desc": "Opp Dunearn Sec Sch"
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_BBRD_6",
      "t": 0.95,
      "side": -1,
      "code": "43679",
      "desc": "Blk 402"
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.246,
      "side": 1,
      "code": "43681",
      "desc": "Bt Batok Hme for the Aged"
    },
    {
      "a": "U_BBRD_S",
      "b": "J_BB_AVE2",
      "t": 0.658,
      "side": 1,
      "code": "43771",
      "desc": "Opp Blk 433B"
    },
    {
      "a": "U_BBRD_S",
      "b": "J_BB_AVE2",
      "t": 0.545,
      "side": -1,
      "code": "43779",
      "desc": "Blk 433C"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.481,
      "side": -1,
      "code": "43831",
      "desc": "Blk 334"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.698,
      "side": 1,
      "code": "43839",
      "desc": "Opp Blk 336"
    },
    {
      "a": "B_ST33_1",
      "b": "M_ST33",
      "t": 0.363,
      "side": 1,
      "code": "43841",
      "desc": "Blk 324"
    },
    {
      "a": "B_CCKA1_4",
      "b": "J_CCKA1_AVE6",
      "t": 0.188,
      "side": -1,
      "code": "44091",
      "desc": "Choa Chu Kang Mkt"
    },
    {
      "a": "B_CCKA1_4",
      "b": "J_CCKA1_AVE6",
      "t": 0.016,
      "side": 1,
      "code": "44099",
      "desc": "Opp Choa Chu Kang Mkt"
    },
    {
      "a": "B_CCKA1_3",
      "b": "J_CCKA1_AVE7",
      "t": 0.472,
      "side": -1,
      "code": "44101",
      "desc": "Aft Hong San Terr"
    },
    {
      "a": "B_CCKA1_2",
      "b": "B_CCKA1_3",
      "t": 0.953,
      "side": 1,
      "code": "44109",
      "desc": "Opp Hong San Terr"
    },
    {
      "a": "J_TWLN_CCKA1",
      "b": "J_CCKA1_TWAVE",
      "t": 0.229,
      "side": -1,
      "code": "44111",
      "desc": "Opp Blk 203"
    },
    {
      "a": "J_TWLN_CCKA1",
      "b": "J_CCKA1_CENTRAL",
      "t": 0.309,
      "side": -1,
      "code": "44119",
      "desc": "Blk 204"
    },
    {
      "a": "J_CCKWAY_GROVE",
      "b": "PED_CCKWAY",
      "t": 0.482,
      "side": -1,
      "code": "44121",
      "desc": "Blk 113"
    },
    {
      "a": "J_CCKWAY_GROVE",
      "b": "PED_CCKWAY",
      "t": 0.429,
      "side": 1,
      "code": "44129",
      "desc": "Sol Acres Condo"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.659,
      "side": 1,
      "code": "44131",
      "desc": "Blk 26"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.641,
      "side": -1,
      "code": "44139",
      "desc": "Opp Blk 26"
    },
    {
      "a": "J_CCK_TWAVE",
      "b": "U_PHOENIX",
      "t": 0.98,
      "side": 1,
      "code": "44141",
      "desc": "Phoenix Stn"
    },
    {
      "a": "J_CCK_TWAVE",
      "b": "U_PHOENIX",
      "t": 0.898,
      "side": -1,
      "code": "44149",
      "desc": "Opp Phoenix Stn"
    },
    {
      "a": "SIG_BB_FIRE",
      "b": "B_BBRD_4",
      "t": 0.525,
      "side": -1,
      "code": "44159",
      "desc": "Bt Batok Fire Stn"
    },
    {
      "a": "J_BB_AVE5",
      "b": "J_BB_PAVILION",
      "t": 0.699,
      "side": 1,
      "code": "44161",
      "desc": "Aft Bt Batok West Ave 5"
    },
    {
      "a": "J_BB_AVE5",
      "b": "J_BB_PAVILION",
      "t": 0.697,
      "side": -1,
      "code": "44169",
      "desc": "Bef Bt Batok West Ave 5"
    },
    {
      "a": "B_BRICK_2",
      "b": "J_BRICK_AVE6",
      "t": 0.62,
      "side": -1,
      "code": "30111",
      "desc": "Blk 804B"
    },
    {
      "a": "B_BRICK_2",
      "b": "J_BRICK_AVE6",
      "t": 0.21,
      "side": -1,
      "code": "30121",
      "desc": "Blk 805D"
    },
    {
      "a": "B_BRICK_2",
      "b": "J_BRICK_AVE6",
      "t": 0.358,
      "side": 1,
      "code": "30129",
      "desc": "Opp Blk 805D"
    },
    {
      "a": "B_BBRD_1",
      "b": "J_BB_AVE7",
      "t": 0.253,
      "side": 1,
      "code": "44179",
      "desc": "Aft Bt Batok West Ave 5"
    },
    {
      "a": "B_TWAVE_1",
      "b": "TWAVE_PED",
      "t": 0.829,
      "side": 1,
      "code": "44271",
      "desc": "Bet Blks 13/14"
    },
    {
      "a": "TWAVE_PED",
      "b": "B_TWAVE_2",
      "t": 0.572,
      "side": -1,
      "code": "44279",
      "desc": "Blk 157"
    },
    {
      "a": "J_TWAVE_CRES",
      "b": "M_TWAVE_MID",
      "t": 0.519,
      "side": 1,
      "code": "44281",
      "desc": "Blk 8"
    },
    {
      "a": "M_TWAVE_MID",
      "b": "PED_TWAVE_W",
      "t": 0.131,
      "side": -1,
      "code": "44289",
      "desc": "Blk 6"
    },
    {
      "a": "B_TWAVE_7",
      "b": "B_TWAVE_8",
      "t": 0.548,
      "side": -1,
      "code": "44299",
      "desc": "CCK Polyclinic"
    }
  ],
  "humps": [
    {
      "a": "B_ST33_1",
      "b": "M_ST33",
      "t": 0.406
    },
    {
      "a": "M_ST33",
      "b": "B_ST32_4",
      "t": 0.512
    },
    {
      "a": "B_ST32_1",
      "b": "B_ST32_2",
      "t": 0.114
    },
    {
      "a": "TWLN_NE",
      "b": "M_TWAVE_MID",
      "t": 0.136
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.354
    },
    {
      "a": "PED_TWAVE_W",
      "b": "B_TWAVE_7",
      "t": 0.885
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_ST31_CC",
      "t": 0.849
    },
    {
      "a": "B_TWAVE_6",
      "b": "J_TWAVE_CRES",
      "t": 0.05
    },
    {
      "a": "M_TWAVE_MID",
      "b": "PED_TWAVE_W",
      "t": 0.686
    },
    {
      "a": "B_TWAVE_8",
      "b": "J_CCKA1_TWAVE",
      "t": 0.05
    },
    {
      "a": "B_CCKA1_4",
      "b": "J_CCKA1_AVE6",
      "t": 0.184
    },
    {
      "a": "J_CCK_TWLN",
      "b": "TWLN_FORK",
      "t": 0.194
    }
  ],
  "speedStrips": [
    {
      "a": "B_AVE4_3",
      "b": "PED_AVE4",
      "t": 0.362
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.797
    },
    {
      "a": "M_AVE4",
      "b": "B_AVE4_3",
      "t": 0.5
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.461
    }
  ],
  "wordMarkings": [
    {
      "a": "U_PHOENIX",
      "b": "U_PHOENIX_EXT",
      "t": 0.661,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "PED_AVE2_W",
      "b": "B_AVE2_4",
      "t": 0.853,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "B_ST32_4",
      "b": "B_ST32_5",
      "t": 0.036,
      "side": 1,
      "word": "HUMP"
    },
    {
      "a": "B_CCKRD_3",
      "b": "J_CCK_TWAVE",
      "t": 0.109,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_TWLN_1",
      "b": "TWLN_NE",
      "t": 0.047,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.295,
      "side": 1,
      "word": "X-ING"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.204,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.827,
      "side": 1,
      "word": "X-ING"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.894,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "PED_AVE2_W",
      "b": "B_AVE2_4",
      "t": 0.372,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "M_ST33",
      "b": "B_ST32_1",
      "t": 0.36,
      "side": 1,
      "word": "HUMP"
    },
    {
      "a": "B_AVE4_2",
      "b": "M_AVE4",
      "t": 0.504,
      "side": -1,
      "word": "X-ING"
    },
    {
      "a": "M_ST33",
      "b": "B_ST32_1",
      "t": 0.111,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "B_AVE4_1",
      "b": "B_AVE4_2",
      "t": 0.86,
      "side": 1,
      "word": "STRIPS"
    },
    {
      "a": "B_AVE4_3",
      "b": "PED_AVE4",
      "t": 0.948,
      "side": -1,
      "word": "STRIPS"
    },
    {
      "a": "B_AVE4_2",
      "b": "M_AVE4",
      "t": 0.786,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.276,
      "side": 1,
      "word": "STRIPS"
    },
    {
      "a": "J_AVE5_ST34",
      "b": "PED_ST34_STANTHONY",
      "t": 0.47,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "PED_ST32_STANTHONY",
      "b": "J_AVE7_ST32",
      "t": 0.808,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE2_AVE4",
      "b": "B_AVE4_1",
      "t": 0.782,
      "side": 1,
      "word": "X-ING"
    },
    {
      "a": "B_AVE2_3",
      "b": "PED_AVE2_W",
      "t": 0.025,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_SW",
      "b": "TWLN_W1",
      "t": 0.014,
      "side": 1,
      "word": "STOP"
    },
    {
      "a": "TWLN_NE",
      "b": "M_TWAVE_MID",
      "t": 0.492,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.838,
      "side": 1,
      "word": "STRIPS"
    },
    {
      "a": "PED_ST32_STANTHONY",
      "b": "J_AVE7_ST32",
      "t": 0.707,
      "side": -1,
      "word": "X-ING"
    },
    {
      "a": "B_ST32_2",
      "b": "B_ST32_3",
      "t": 0.073,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "M_ST33",
      "b": "B_ST32_4",
      "t": 0.188,
      "side": 1,
      "word": "HUMP"
    },
    {
      "a": "B_ST33_1",
      "b": "M_ST33",
      "t": 0.759,
      "side": 1,
      "word": "HUMP"
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_ST31_CC",
      "t": 0.117,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_ST31_CC",
      "t": 0.181,
      "side": -1,
      "word": "X-ING"
    },
    {
      "a": "B_TWLN_1",
      "b": "TWLN_NE",
      "t": 0.357,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.338,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.337,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE2_AVE4",
      "b": "B_AVE4_1",
      "t": 0.59,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "U_PHOENIX",
      "b": "U_PHOENIX_EXT",
      "t": 0.871,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.474,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.667,
      "side": -1,
      "word": "BUS"
    },
    {
      "a": "TWLN_N2",
      "b": "J_TWLN_CCKA1",
      "t": 0.166,
      "side": -1,
      "word": "X-ING"
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_AVE2_5",
      "t": 0.722,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.085,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.837,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "B_ST32_3",
      "b": "J_ST31_ST32",
      "t": 0.905,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "B_ST32_3",
      "b": "J_ST31_ST32",
      "t": 0.365,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_ST32_3",
      "b": "J_ST31_ST32",
      "t": 0.451,
      "side": 1,
      "word": "X-ING"
    },
    {
      "a": "B_TWAVE_7",
      "b": "B_TWAVE_8",
      "t": 0.814,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "AVE5_CURVE",
      "b": "M_GOMBAK",
      "t": 0.404,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "AVE5_CURVE",
      "b": "M_GOMBAK",
      "t": 0.577,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE5_ST34",
      "b": "AVE5_CURVE",
      "t": 0.386,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_NW",
      "b": "TWLN_N2",
      "t": 0.312,
      "side": 1,
      "word": "X-ING"
    },
    {
      "a": "TWLN_NW",
      "b": "TWLN_N2",
      "t": 0.457,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_NW",
      "b": "B_TWLN_1",
      "t": 0.902,
      "side": -1,
      "word": "X-ING"
    },
    {
      "a": "J_AVE5_ST34",
      "b": "AVE5_CURVE",
      "t": 0.711,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "J_AVE5_ST34",
      "b": "AVE5_CURVE",
      "t": 0.546,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "AVE5_CURVE",
      "b": "M_GOMBAK",
      "t": 0.218,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "PED_AVE5_MRT",
      "b": "B_AVE5_3",
      "t": 0.556,
      "side": -1,
      "word": "TAXI"
    },
    {
      "a": "TWLN_SE",
      "b": "TWLN_E1",
      "t": 0.587,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_NW",
      "b": "TWLN_N2",
      "t": 0.246,
      "side": -1,
      "word": "X-ING"
    },
    {
      "a": "TWLN_W1",
      "b": "TWLN_W2",
      "t": 0.708,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_SW",
      "b": "TWLN_W1",
      "t": 0.327,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_FORK",
      "b": "TWLN_SW",
      "t": 0.75,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "TWLN_FORK",
      "b": "TWLN_SE",
      "t": 0.668,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "B_GROVE_2",
      "b": "B_GROVE_3",
      "t": 0.361,
      "side": 1,
      "word": "HUMP"
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.539,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.542,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.786,
      "side": 1,
      "word": "SCHOOL"
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.791,
      "side": -1,
      "word": "SCHOOL"
    },
    {
      "a": "PED_GROVE",
      "b": "J_GROVE_AVE7",
      "t": 0.475,
      "side": -1,
      "word": "SCHOOL"
    },
    {
      "a": "PED_GROVE",
      "b": "J_GROVE_AVE7",
      "t": 0.585,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "J_CCK_TWAVE",
      "b": "U_PHOENIX",
      "t": 0.586,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "M_TWAVE_MID",
      "b": "PED_TWAVE_W",
      "t": 0.942,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "PED_TWAVE_W",
      "b": "B_TWAVE_7",
      "t": 0.229,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "B_TWAVE_8",
      "b": "J_CCKA1_TWAVE",
      "t": 0.733,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "B_CCKRD_3",
      "b": "J_CCK_TWAVE",
      "t": 0.178,
      "side": -1,
      "word": "BUS"
    },
    {
      "a": "TWLN_N2",
      "b": "J_TWLN_CCKA1",
      "t": 0.209,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "ESSO_AVE5",
      "b": "B_AVE5_2",
      "t": 0.298,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_AVE5_1",
      "b": "ESSO_AVE5",
      "t": 0.432,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_TWAVE_6",
      "b": "J_TWAVE_CRES",
      "t": 0.606,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "M_AVE4",
      "b": "B_ST33_1",
      "t": 0.402,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_ST33_1",
      "b": "M_ST33",
      "t": 0.17,
      "side": 1,
      "word": "SLOW"
    },
    {
      "a": "B_ST33_1",
      "b": "M_ST33",
      "t": 0.17,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "U_PHOENIX",
      "b": "U_PHOENIX_EXT",
      "t": 0.197,
      "side": -1,
      "word": "BUS"
    },
    {
      "a": "J_CCK_TWAVE",
      "b": "U_PHOENIX",
      "t": 0.931,
      "side": -1,
      "word": "BUS"
    },
    {
      "a": "PED_ST31_CC",
      "b": "J_ST31_ST32",
      "t": 0.52,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_ST31_CC",
      "t": 0.597,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "B_CCKA1_4",
      "b": "J_CCKA1_AVE6",
      "t": 0.507,
      "side": -1,
      "word": "HUMP"
    },
    {
      "a": "B_CCKA1_4",
      "b": "J_CCKA1_AVE6",
      "t": 0.587,
      "side": -1,
      "word": "SLOW"
    },
    {
      "a": "B_BRICK_2",
      "b": "J_BRICK_AVE6",
      "t": 0.66,
      "side": -1,
      "word": "BUS"
    }
  ],
  "cameras": [
    {
      "a": "U_BBRD_S",
      "b": "J_BB_AVE2",
      "t": 0.82,
      "side": 1,
      "kind": "SPEED",
      "limit": 70,
      "label": "Speed Camera (70 km/h) · Bukit Batok Rd NB"
    },
    {
      "a": "J_BB_AVE2",
      "b": "U_BBRD_S",
      "t": 0.22,
      "side": 1,
      "kind": "SPEED",
      "limit": 70,
      "label": "Speed Camera (70 km/h) · Bukit Batok Rd SB"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.109,
      "side": -1,
      "kind": "REDLIGHT",
      "limit": 60,
      "label": "Red Light Camera · Choa Chu Kang Rd"
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_BBRD_6",
      "t": 0.301,
      "side": -1,
      "kind": "REDLIGHT",
      "limit": 70,
      "label": "Red Light Camera · Bukit Batok Rd / Ave 2"
    },
    {
      "a": "B_BBRD_6",
      "b": "J_BB_AVE7",
      "t": 0.791,
      "side": 0,
      "kind": "REDLIGHT",
      "limit": 70,
      "label": "Red Light Camera · Bukit Batok Rd / W Ave 7 (Shot 29)"
    },
    {
      "a": "B_BRICK_2",
      "b": "J_BRICK_AVE6",
      "t": 0.893,
      "side": 0,
      "kind": "REDLIGHT",
      "limit": 60,
      "label": "Red Light Camera · Brickland Rd / CCK Ave 6 (Shot 26)"
    }
  ],
  "busGiveWayBays": [
    {
      "a": "J_CCK_TWAVE",
      "b": "U_PHOENIX",
      "t": 0.645,
      "side": 1,
      "label": "Give Way to Buses · CCK Road"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.166,
      "side": 1,
      "label": "Give Way to Buses · CCK Road"
    }
  ],
  "raisedZebras": [
    {
      "a": "TWLN_NE",
      "b": "M_TWAVE_MID",
      "t": 0.232,
      "label": "Teck Whye Lane Raised Zebra Crossing"
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.662,
      "label": "Bukit Batok W Ave 7 Zebra Crossing",
      "flat": true
    },
    {
      "a": "TWLN_NW",
      "b": "B_TWLN_1",
      "t": 0.356,
      "label": "Teck Whye Lane Raised Zebra Crossing"
    },
    {
      "a": "B_ST32_3",
      "b": "J_ST31_ST32",
      "t": 0.717,
      "label": "St 32 Zebra Crossing",
      "flat": true
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_ST31_CC",
      "t": 0.377,
      "label": "St 31 Raised Zebra Crossing"
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.587,
      "label": "Bukit Batok W Ave 7 Raised Zebra Crossing"
    },
    {
      "a": "TWLN_NW",
      "b": "TWLN_N2",
      "t": 0.843,
      "label": "Teck Whye Lane Raised Zebra Crossing"
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.351,
      "label": "Bukit Batok W Ave 2 Zebra Crossing",
      "flat": true
    },
    {
      "a": "B_AVE4_1",
      "b": "B_AVE4_2",
      "t": 0.591,
      "label": "Bukit Batok W Ave 4 Raised Zebra Crossing"
    }
  ],
  "linkways": [
    {
      "a": "SIG_BB_FIRE",
      "b": "B_BBRD_4",
      "t": 0.436,
      "height": 5.4,
      "label": "Bukit Batok Road Overhead Bridge #55293 (4.5m)"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "B_CCKRD_3",
      "t": 0.18,
      "height": 5.4,
      "label": "CCK Road Overhead Bridge #52914 (7.2m)"
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_BBRD_6",
      "t": 0.815,
      "height": 5.4,
      "label": "Bukit Batok Road Overhead Bridge #51590 (5.6m)"
    },
    {
      "a": "J_CCK_TWAVE",
      "b": "U_PHOENIX",
      "t": 0.792,
      "height": 5.4,
      "label": "CCK Road Overhead Bridge #52911 (9.2m)"
    },
    {
      "a": "PED_ST34_STANTHONY",
      "b": "J_AVE5_ST34",
      "t": 0.24,
      "height": 4.8,
      "label": "St 34 St. Anthony's Covered Linkway (4.5m)"
    }
  ],
  "streetNameSigns": [
    {
      "a": "GATE_50",
      "b": "J_BB_AVE5",
      "t": 0.18,
      "side": 1,
      "text": "Bt Batok W Ave 5"
    },
    {
      "a": "J_BB_AVE5",
      "b": "J_BB_PAVILION",
      "t": 0.117,
      "side": 1,
      "text": "Bukit Batok Rd"
    },
    {
      "a": "J_BB_CCKWAY",
      "b": "B_CCKRD_1",
      "t": 0.63,
      "side": 1,
      "text": "Choa Chu Kang Rd"
    },
    {
      "a": "J_CCK_TWLN",
      "b": "TWLN_FORK",
      "t": 0.12,
      "side": 1,
      "text": "Teck Whye Ln"
    },
    {
      "a": "J_CCKA1_TWAVE",
      "b": "B_TWAVE_8",
      "t": 0.395,
      "side": 1,
      "text": "Teck Whye Ave"
    },
    {
      "a": "J_BB_CCKWAY",
      "b": "B_CCKWAY_1",
      "t": 0.637,
      "side": 1,
      "text": "Choa Chu Kang Way"
    },
    {
      "a": "B_CCKA1_3",
      "b": "J_CCKA1_AVE7",
      "t": 0.786,
      "side": 1,
      "text": "Choa Chu Kang Ave 7"
    },
    {
      "a": "J_BB_AVE5",
      "b": "J_BRICK_GROVE",
      "t": 0.12,
      "side": 1,
      "text": "Brickland Rd"
    },
    {
      "a": "J_BRICK_GROVE",
      "b": "J_GROVE_AVE7",
      "t": 0.16,
      "side": 1,
      "text": "Choa Chu Kang Grove"
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_AVE2_5",
      "t": 0.473,
      "side": 1,
      "text": "Bt Batok W Ave 2"
    },
    {
      "a": "J_AVE2_AVE4",
      "b": "B_AVE4_1",
      "t": 0.392,
      "side": 1,
      "text": "Bt Batok W Ave 4"
    },
    {
      "a": "M_GOMBAK",
      "b": "PED_ST31_CC",
      "t": 0.178,
      "side": 1,
      "text": "Bt Batok St 31"
    },
    {
      "a": "M_ST33",
      "b": "B_ST32_4",
      "t": 0.345,
      "side": 1,
      "text": "Bt Batok St 32"
    },
    {
      "a": "M_AVE4",
      "b": "B_ST33_1",
      "t": 0.907,
      "side": 1,
      "text": "Bt Batok St 33"
    },
    {
      "a": "J_ST34_ST32",
      "b": "PED_ST34_STANTHONY",
      "t": 0.24,
      "side": 1,
      "text": "Bt Batok St 34"
    },
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.18,
      "side": 1,
      "text": "Bt Batok W Ave 7"
    }
  ],
  "schoolZones": [
    {
      "a": "J_AVE5_AVE7",
      "b": "J_AVE7_ST32",
      "t": 0.625,
      "len": 213.8,
      "school": "School zone signs (LTA 3134 / 3064)",
      "signA": true,
      "signB": false
    },
    {
      "a": "J_AVE5_ST34",
      "b": "PED_ST34_STANTHONY",
      "t": 0.747,
      "len": 94.8,
      "school": "St.Anthony Primary School",
      "signA": true,
      "signB": false
    },
    {
      "a": "PED_ST34_STANTHONY",
      "b": "J_ST34_ST32",
      "t": 0.5,
      "len": 99.0,
      "school": "St.Anthony Primary School",
      "signA": false,
      "signB": false
    },
    {
      "a": "J_BB_AVE2",
      "b": "B_AVE2_5",
      "t": 0.833,
      "len": 24.2,
      "school": "Hong Kah Primary School",
      "signA": true,
      "signB": false
    },
    {
      "a": "B_AVE2_5",
      "b": "B_AVE2_6",
      "t": 0.5,
      "len": 60.5,
      "school": "Hong Kah Primary School",
      "signA": false,
      "signB": false
    },
    {
      "a": "B_AVE2_6",
      "b": "B_AVE2_7",
      "t": 0.5,
      "len": 242.1,
      "school": "Hong Kah Primary School",
      "signA": false,
      "signB": true
    },
    {
      "a": "B_GROVE_3",
      "b": "B_GROVE_4",
      "t": 0.73,
      "len": 55.3,
      "school": "School zone signs (LTA 3134 / 3064)",
      "signA": true,
      "signB": false
    },
    {
      "a": "B_GROVE_4",
      "b": "PED_GROVE",
      "t": 0.5,
      "len": 49.6,
      "school": "School zone signs (LTA 3134 / 3064)",
      "signA": false,
      "signB": false
    },
    {
      "a": "PED_GROVE",
      "b": "J_GROVE_AVE7",
      "t": 0.329,
      "len": 98.1,
      "school": "School zone signs (LTA 3134 / 3064)",
      "signA": false,
      "signB": true
    },
    {
      "a": "J_AVE7_AVE4",
      "b": "J_AVE7_ST32",
      "t": 0.85,
      "len": 56.7,
      "school": "School zone signs (LTA 3134 / 3064)",
      "signA": true,
      "signB": false
    },
    {
      "a": "B_ST32_4",
      "b": "B_ST32_5",
      "t": 0.618,
      "len": 58.2,
      "school": "St.Anthony Primary School",
      "signA": true,
      "signB": false
    },
    {
      "a": "B_ST32_5",
      "b": "J_ST34_ST32",
      "t": 0.5,
      "len": 36.7,
      "school": "St.Anthony Primary School",
      "signA": false,
      "signB": false
    },
    {
      "a": "J_ST34_ST32",
      "b": "PED_ST32_STANTHONY",
      "t": 0.5,
      "len": 78.3,
      "school": "St.Anthony Primary School",
      "signA": false,
      "signB": false
    },
    {
      "a": "PED_ST32_STANTHONY",
      "b": "J_AVE7_ST32",
      "t": 0.356,
      "len": 64.0,
      "school": "St.Anthony Primary School",
      "signA": false,
      "signB": true
    }
  ],
  "speedSigns": [
    {
      "from": "J_AVE2_AVE5",
      "to": "PED_AVE2_E",
      "d": 58.5,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BB_AVE2",
      "to": "B_AVE2_5",
      "d": 43.8,
      "value": "60",
      "school": false
    },
    {
      "from": "J_CCK_TWAVE",
      "to": "B_CCKRD_3",
      "d": 43.5,
      "value": "60",
      "school": false
    },
    {
      "from": "B_CCKRD_3",
      "to": "J_CCK_TWAVE",
      "d": 13.7,
      "value": "60",
      "school": false
    },
    {
      "from": "B_CCKWAY_1",
      "to": "J_CCKWAY_GROVE",
      "d": 4.0,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BB_AVE5",
      "to": "B_BBRD_1",
      "d": 83.7,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE7",
      "to": "B_BBRD_1",
      "d": 306.3,
      "value": "70",
      "school": false
    },
    {
      "from": "B_BBRD_1",
      "to": "J_BB_AVE7",
      "d": 6.1,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE5",
      "to": "J_BRICK_GROVE",
      "d": 119.0,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BB_AVE5",
      "to": "GATE_50",
      "d": 108.9,
      "value": "50",
      "school": false
    },
    {
      "from": "B_BBRD_1",
      "to": "J_BB_AVE7",
      "d": 255.5,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE7",
      "to": "B_BBRD_1",
      "d": 36.7,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_CCKWAY",
      "to": "B_BBRD_5",
      "d": 44.9,
      "value": "70",
      "school": false
    },
    {
      "from": "PED_ST31_CC",
      "to": "J_ST31_ST32",
      "d": 26.0,
      "value": "40",
      "school": true
    },
    {
      "from": "J_BB_AVE5",
      "to": "J_BB_PAVILION",
      "d": 103.4,
      "value": "70",
      "school": false
    },
    {
      "from": "B_CCKRD_1",
      "to": "B_CCKRD_2",
      "d": 0.9,
      "value": "50",
      "school": false
    },
    {
      "from": "B_BBRD_6",
      "to": "J_BB_AVE2",
      "d": 281.4,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE2",
      "to": "B_BBRD_6",
      "d": 77.7,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_PAVILION",
      "to": "B_BBRD_2",
      "d": 29.0,
      "value": "70",
      "school": false
    },
    {
      "from": "SIG_BB_FIRE",
      "to": "B_BBRD_3",
      "d": 9.4,
      "value": "70",
      "school": false
    },
    {
      "from": "U_BBRD_S",
      "to": "U_BBRD_S_EXT",
      "d": 60.6,
      "value": "70",
      "school": false
    },
    {
      "from": "U_BBRD_S_EXT",
      "to": "U_BBRD_S",
      "d": 49.9,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE2",
      "to": "U_BBRD_S",
      "d": 71.3,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE7",
      "to": "B_BBRD_6",
      "d": 39.3,
      "value": "70",
      "school": false
    },
    {
      "from": "J_BB_AVE7",
      "to": "B_AVE7_1",
      "d": 103.8,
      "value": "50",
      "school": false
    },
    {
      "from": "B_BBRD_6",
      "to": "J_BB_AVE7",
      "d": 78.7,
      "value": "70",
      "school": false
    },
    {
      "from": "B_BBRD_6",
      "to": "J_BB_AVE2",
      "d": 226.6,
      "value": "70",
      "school": false
    },
    {
      "from": "J_AVE5_ST34",
      "to": "PED_ST34_STANTHONY",
      "d": 32.9,
      "value": "40",
      "school": true
    },
    {
      "from": "J_AVE7_ST32",
      "to": "PED_ST32_STANTHONY",
      "d": 40.8,
      "value": "40",
      "school": true
    },
    {
      "from": "B_ST32_4",
      "to": "B_ST32_5",
      "d": 73.3,
      "value": "40",
      "school": true
    },
    {
      "from": "J_ST34_ST32",
      "to": "PED_ST34_STANTHONY",
      "d": 19.5,
      "value": "40",
      "school": true
    },
    {
      "from": "B_BRICK_2",
      "to": "J_BRICK_AVE6",
      "d": 408.0,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BRICK_AVE6",
      "to": "B_BRICK_2",
      "d": 92.5,
      "value": "60",
      "school": false
    },
    {
      "from": "J_CCKWAY_CCKA1",
      "to": "PED_CCKWAY",
      "d": 57.6,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BRICK_GROVE",
      "to": "B_BRICK_1",
      "d": 74.7,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BRICK_GROVE",
      "to": "J_BB_AVE5",
      "d": 66.0,
      "value": "60",
      "school": false
    },
    {
      "from": "J_BRICK_GROVE",
      "to": "J_GROVE_AVE7",
      "d": 91.5,
      "value": "50",
      "school": false
    }
  ]
};
