/* EcoLogits.js 3.0.0 - upstream MPL-2.0. License and unmodified source: vendor/ecologits.js-3.0.0/. */
(function(root) {
"use strict";
const modules = {
"data/electricity_mixes.generated.js": function(module, exports, require) {
"use strict";
const ELECTRICITY_MIXES = [
    {
        "name": "ABW",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.55,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "AFG",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.13131,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "AGO",
        "adpe": 1.2407e-7,
        "pe": 5.0407,
        "gwp": 0.18538,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ALB",
        "adpe": 2.2956e-7,
        "pe": 0.2005,
        "gwp": 0.02518,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ARE",
        "adpe": 1.415e-8,
        "pe": 18.9746,
        "gwp": 0.46751,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ARG",
        "adpe": 7.686e-8,
        "pe": 7.8888,
        "gwp": 0.346,
        "wue": 11.4558,
        "warnings": null
    },
    {
        "name": "ARM",
        "adpe": 8.542e-8,
        "pe": 9.0719,
        "gwp": 0.21193,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ASM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.61111,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ATG",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.5946,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "AUS",
        "adpe": 7.908e-8,
        "pe": 12.2247,
        "gwp": 0.52518,
        "wue": 4.7293,
        "warnings": null
    },
    {
        "name": "AUT",
        "adpe": 1.4112e-7,
        "pe": 2.8363,
        "gwp": 0.11691,
        "wue": 5.7222,
        "warnings": null
    },
    {
        "name": "AZE",
        "adpe": 9.257e-8,
        "pe": 11.7022,
        "gwp": 0.6319,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BDI",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.18367,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BEL",
        "adpe": 3.372e-8,
        "pe": 8.9876,
        "gwp": 0.14982,
        "wue": 2.6198,
        "warnings": null
    },
    {
        "name": "BEN",
        "adpe": 2.397e-8,
        "pe": 13.8784,
        "gwp": 0.58416,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BFA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.56213,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BGD",
        "adpe": 3.942e-8,
        "pe": 12.702,
        "gwp": 0.69613,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BGR",
        "adpe": 8.236e-8,
        "pe": 12.118,
        "gwp": 0.27555,
        "wue": 4.6228,
        "warnings": null
    },
    {
        "name": "BHR",
        "adpe": 1.35e-8,
        "pe": 14.0361,
        "gwp": 0.90224,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BHS",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.65333,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BIH",
        "adpe": 1.4801e-7,
        "pe": 14.868,
        "gwp": 0.57064,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BLR",
        "adpe": 8.405e-8,
        "pe": 13.0352,
        "gwp": 0.30925,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BLZ",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.17021,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BMU",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.63934,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BOL",
        "adpe": 9.698e-8,
        "pe": 9.2001,
        "gwp": 0.48129,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BRA",
        "adpe": 1.0962e-7,
        "pe": 1.7701,
        "gwp": 0.10995,
        "wue": 18.6033,
        "warnings": null
    },
    {
        "name": "BRB",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.5946,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BRN",
        "adpe": 1.856e-8,
        "pe": 15.6889,
        "gwp": 0.89209,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BTN",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.02364,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "BWA",
        "adpe": 8.66e-8,
        "pe": 19.6029,
        "gwp": 0.85131,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CAF",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CAN",
        "adpe": 9.932e-8,
        "pe": 4.1955,
        "gwp": 0.19072,
        "wue": 8.1662,
        "warnings": null
    },
    {
        "name": "CHE",
        "adpe": 1.0047e-7,
        "pe": 4.7362,
        "gwp": 0.03922,
        "wue": 5.6641,
        "warnings": null
    },
    {
        "name": "CHL",
        "adpe": 1.0585e-7,
        "pe": 6.434,
        "gwp": 0.28949,
        "wue": 10.5226,
        "warnings": null
    },
    {
        "name": "CHN",
        "adpe": 8.516e-8,
        "pe": 10.6736,
        "gwp": 0.52534,
        "wue": 6.0065,
        "warnings": null
    },
    {
        "name": "CIV",
        "adpe": 9.49e-8,
        "pe": 12.5653,
        "gwp": 0.40501,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CMR",
        "adpe": 1.4631e-7,
        "pe": 5.1439,
        "gwp": 0.2259,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "COD",
        "adpe": 1.7465e-7,
        "pe": 0.097,
        "gwp": 0.02764,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "COG",
        "adpe": 2.6558e-7,
        "pe": 11.4735,
        "gwp": 0.71612,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "COK",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.25,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "COL",
        "adpe": 1.2203e-7,
        "pe": 2.7127,
        "gwp": 0.18681,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "COM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.64286,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CPV",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.46154,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CRI",
        "adpe": 8.639e-8,
        "pe": 1.0579,
        "gwp": 0.0242,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CUB",
        "adpe": 2.995e-8,
        "pe": 16.5378,
        "gwp": 0.64282,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CYM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6338,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "CYP",
        "adpe": 4.488e-8,
        "pe": 11.9763,
        "gwp": 0.489,
        "wue": 1.2947,
        "warnings": null
    },
    {
        "name": "CZE",
        "adpe": 8.176e-8,
        "pe": 11.103,
        "gwp": 0.40146,
        "wue": 3.2133,
        "warnings": null
    },
    {
        "name": "DEU",
        "adpe": 8.787e-8,
        "pe": 8.7477,
        "gwp": 0.32965,
        "wue": 1.947,
        "warnings": null
    },
    {
        "name": "DJI",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.45,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "DMA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "DNK",
        "adpe": 1.574e-8,
        "pe": 6.6454,
        "gwp": 0.11441,
        "wue": 3.1935,
        "warnings": null
    },
    {
        "name": "DOM",
        "adpe": 4.293e-8,
        "pe": 11.121,
        "gwp": 0.53748,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "DZA",
        "adpe": 2.164e-8,
        "pe": 16.2778,
        "gwp": 0.63294,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ECU",
        "adpe": 1.2717e-7,
        "pe": 8.3213,
        "gwp": 0.15902,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "EEE",
        "adpe": 6.423e-8,
        "pe": 8.5477,
        "gwp": 0.28268,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "EGY",
        "adpe": 3.392e-8,
        "pe": 9.3589,
        "gwp": 0.56323,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ERI",
        "adpe": 5.124e-8,
        "pe": 13.1822,
        "gwp": 0.57778,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ESH",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.66667,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ESP",
        "adpe": 5.183e-8,
        "pe": 7.4839,
        "gwp": 0.1536,
        "wue": 6.2088,
        "warnings": null
    },
    {
        "name": "EST",
        "adpe": 9.902e-8,
        "pe": 14.2926,
        "gwp": 0.31915,
        "wue": 2.1986,
        "warnings": null
    },
    {
        "name": "ETH",
        "adpe": 1.7416e-7,
        "pe": 2.3125,
        "gwp": 0.02308,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "FIN",
        "adpe": 8.051e-8,
        "pe": 6.2915,
        "gwp": 0.05747,
        "wue": 4.5289,
        "warnings": null
    },
    {
        "name": "FJI",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.27826,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "FLK",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 1,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "FRA",
        "adpe": 4.858e-8,
        "pe": 9.3135,
        "gwp": 0.04144,
        "wue": 3.6737,
        "warnings": null
    },
    {
        "name": "FRO",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.34694,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GAB",
        "adpe": 1.1384e-7,
        "pe": 8.9556,
        "gwp": 0.52308,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GBR",
        "adpe": 3.71e-8,
        "pe": 9.0976,
        "gwp": 0.21741,
        "wue": 2.329,
        "warnings": null
    },
    {
        "name": "GEO",
        "adpe": 1.38e-7,
        "pe": 2.0119,
        "gwp": 0.14593,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GHA",
        "adpe": 1.56e-7,
        "pe": 5.7652,
        "gwp": 0.46889,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GIB",
        "adpe": 2.862e-8,
        "pe": 11.9066,
        "gwp": 0.59091,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GIN",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.18114,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GLP",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.49701,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GMB",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.66667,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GNB",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.625,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GNQ",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6443,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GRC",
        "adpe": 6.916e-8,
        "pe": 10.5179,
        "gwp": 0.31509,
        "wue": 5.1451,
        "warnings": null
    },
    {
        "name": "GRD",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.66667,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GRL",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.15,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GTM",
        "adpe": 8.033e-8,
        "pe": 6.9261,
        "gwp": 0.30146,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GUF",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.2449,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GUM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.60753,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "GUY",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.64493,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "HKG",
        "adpe": 8.162e-8,
        "pe": 10.8916,
        "gwp": 0.67548,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "HND",
        "adpe": 6.494e-8,
        "pe": 7.8653,
        "gwp": 0.32212,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "HRV",
        "adpe": 1.5399e-7,
        "pe": 6.4549,
        "gwp": 0.1585,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "HTI",
        "adpe": 9.371e-8,
        "pe": 16.2948,
        "gwp": 0.53488,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "HUN",
        "adpe": 6.446e-8,
        "pe": 10.5942,
        "gwp": 0.16302,
        "wue": 3.6874,
        "warnings": null
    },
    {
        "name": "IDN",
        "adpe": 6.105e-8,
        "pe": 9.7582,
        "gwp": 0.68025,
        "wue": 2.2554,
        "warnings": null
    },
    {
        "name": "IND",
        "adpe": 1.001e-7,
        "pe": 16.6775,
        "gwp": 0.67013,
        "wue": 3.4368,
        "warnings": null
    },
    {
        "name": "IRL",
        "adpe": 2.193e-8,
        "pe": 8.0614,
        "gwp": 0.25654,
        "wue": 1.4769,
        "warnings": null
    },
    {
        "name": "IRN",
        "adpe": 2.203e-8,
        "pe": 14.1505,
        "gwp": 0.65953,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "IRQ",
        "adpe": 4.043e-8,
        "pe": 19.0682,
        "gwp": 0.6831,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ISL",
        "adpe": 7.819e-8,
        "pe": 0.0128,
        "gwp": 0.02782,
        "wue": 6.1409,
        "warnings": null
    },
    {
        "name": "ISR",
        "adpe": 6.102e-8,
        "pe": 9.7726,
        "gwp": 0.49269,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ITA",
        "adpe": 5.439e-8,
        "pe": 7.9351,
        "gwp": 0.28478,
        "wue": 4.8374,
        "warnings": null
    },
    {
        "name": "JAM",
        "adpe": 1.96e-8,
        "pe": 13.5858,
        "gwp": 0.56301,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "JOR",
        "adpe": 1.47e-8,
        "pe": 13.0065,
        "gwp": 0.52979,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "JPN",
        "adpe": 5.966e-8,
        "pe": 9.1105,
        "gwp": 0.47726,
        "wue": 2.3063,
        "warnings": null
    },
    {
        "name": "KAZ",
        "adpe": 1.3539e-7,
        "pe": 11.7616,
        "gwp": 0.80532,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "KEN",
        "adpe": 9.585e-8,
        "pe": 6.4166,
        "gwp": 0.09544,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "KGZ",
        "adpe": 1.8183e-7,
        "pe": 2.0456,
        "gwp": 0.15273,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "KHM",
        "adpe": 3.192e-8,
        "pe": 18.2978,
        "gwp": 0.49887,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "KIR",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.5,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "KNA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6087,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "KOR",
        "adpe": 5.18e-8,
        "pe": 9.9136,
        "gwp": 0.41706,
        "wue": 1.8877,
        "warnings": null
    },
    {
        "name": "KWT",
        "adpe": 1.412e-8,
        "pe": 12.7407,
        "gwp": 0.63531,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LAO",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.23208,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LBN",
        "adpe": 1.821e-8,
        "pe": 11.995,
        "gwp": 0.38951,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LBR",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.31579,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LBY",
        "adpe": 2.066e-8,
        "pe": 19.116,
        "gwp": 0.82683,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LCA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.65,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LKA",
        "adpe": 9.869e-8,
        "pe": 8.7599,
        "gwp": 0.32928,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LSO",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.02083,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "LTU",
        "adpe": 2.946e-8,
        "pe": 10.6476,
        "gwp": 0.13836,
        "wue": 5.8994,
        "warnings": null
    },
    {
        "name": "LUX",
        "adpe": 1.0569e-7,
        "pe": 8.0213,
        "gwp": 0.12338,
        "wue": 12.7784,
        "warnings": null
    },
    {
        "name": "LVA",
        "adpe": 1.5376e-7,
        "pe": 3.7781,
        "gwp": 0.13876,
        "wue": 2.5526,
        "warnings": null
    },
    {
        "name": "MAC",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.47436,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MAR",
        "adpe": 6.411e-8,
        "pe": 9.9697,
        "gwp": 0.5964,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MDA",
        "adpe": 1.1067e-7,
        "pe": 17.4518,
        "gwp": 0.63312,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MDG",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.4321,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MDV",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.61177,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MEX",
        "adpe": 5.784e-8,
        "pe": 9.9732,
        "gwp": 0.47402,
        "wue": 5.3047,
        "warnings": null
    },
    {
        "name": "MKD",
        "adpe": 1.1987e-7,
        "pe": 12.1032,
        "gwp": 0.44135,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MLI",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.53859,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MLT",
        "adpe": 4.948e-8,
        "pe": 16.3514,
        "gwp": 0.48402,
        "wue": 1.1185,
        "warnings": null
    },
    {
        "name": "MMR",
        "adpe": 1.527e-7,
        "pe": 6.6701,
        "gwp": 0.50299,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MNE",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.26423,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MNG",
        "adpe": 1.7636e-7,
        "pe": 14.5244,
        "gwp": 0.81631,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MOZ",
        "adpe": 1.4838e-7,
        "pe": 0.0336,
        "gwp": 0.12936,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MRT",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.51208,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MSR",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 1,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MTQ",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.5298,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MUS",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.64223,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MWI",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.05465,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "MYS",
        "adpe": 4.494e-8,
        "pe": 10.5875,
        "gwp": 0.60197,
        "wue": 1.6778,
        "warnings": null
    },
    {
        "name": "NAM",
        "adpe": 1.2828e-7,
        "pe": 3.277,
        "gwp": 0.04878,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NCL",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.5609,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NER",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.67368,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NGA",
        "adpe": 6.21e-8,
        "pe": 9.1812,
        "gwp": 0.45571,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NIC",
        "adpe": 4.15e-8,
        "pe": 11.5328,
        "gwp": 0.30089,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NLD",
        "adpe": 3.293e-8,
        "pe": 7.4815,
        "gwp": 0.25356,
        "wue": 3.433,
        "warnings": null
    },
    {
        "name": "NOR",
        "adpe": 1.2749e-7,
        "pe": 0.1386,
        "gwp": 0.02811,
        "wue": 6.6633,
        "warnings": null
    },
    {
        "name": "NPL",
        "adpe": 2.3827e-7,
        "pe": 0.1367,
        "gwp": 0.02426,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NRU",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "NZL",
        "adpe": 7.205e-8,
        "pe": 3.9817,
        "gwp": 0.09276,
        "wue": 14.9681,
        "warnings": null
    },
    {
        "name": "OMN",
        "adpe": 3.741e-8,
        "pe": 22.3058,
        "gwp": 0.54447,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PAK",
        "adpe": 8.43e-8,
        "pe": 10.886,
        "gwp": 0.34656,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PAN",
        "adpe": 7.906e-8,
        "pe": 5.4656,
        "gwp": 0.22115,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PER",
        "adpe": 9.527e-8,
        "pe": 4.0973,
        "gwp": 0.23825,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PHL",
        "adpe": 5.953e-8,
        "pe": 8.4176,
        "gwp": 0.58829,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PNG",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.51374,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "POL",
        "adpe": 1.0195e-7,
        "pe": 11.1352,
        "gwp": 0.5886,
        "wue": 2.5135,
        "warnings": null
    },
    {
        "name": "PRI",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.65466,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PRK",
        "adpe": 1.1746e-7,
        "pe": 7.9688,
        "gwp": 0.34059,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PRT",
        "adpe": 3.419e-8,
        "pe": 6.5813,
        "gwp": 0.12791,
        "wue": 9.5932,
        "warnings": null
    },
    {
        "name": "PRY",
        "adpe": 1.4918e-7,
        "pe": 0.0195,
        "gwp": 0.0247,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PSE",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.41414,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "PYF",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.43056,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "QAT",
        "adpe": 1.324e-8,
        "pe": 11.8805,
        "gwp": 0.58152,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "REU",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.39414,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ROU",
        "adpe": 9.818e-8,
        "pe": 9.1329,
        "gwp": 0.25075,
        "wue": 7.3563,
        "warnings": null
    },
    {
        "name": "RUS",
        "adpe": 9.603e-8,
        "pe": 10.9691,
        "gwp": 0.44973,
        "wue": 3.4595,
        "warnings": null
    },
    {
        "name": "RWA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.35398,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SAU",
        "adpe": 1.342e-8,
        "pe": 14.0581,
        "gwp": 0.69195,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SDN",
        "adpe": 9.557e-8,
        "pe": 12.8292,
        "gwp": 0.15369,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SEN",
        "adpe": 4.707e-8,
        "pe": 13.0059,
        "gwp": 0.53997,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SGP",
        "adpe": 1.985e-8,
        "pe": 10.3089,
        "gwp": 0.49709,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SHN",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 1,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SLB",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.63636,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SLE",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.04762,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SLV",
        "adpe": 4.721e-8,
        "pe": 5.1138,
        "gwp": 0.13932,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SOM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.51163,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SPM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SRB",
        "adpe": 1.3277e-7,
        "pe": 10.311,
        "gwp": 0.6958,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SSD",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.64286,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "STP",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.55556,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SUR",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.32184,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SVK",
        "adpe": 6.061e-8,
        "pe": 8.8184,
        "gwp": 0.09485,
        "wue": 5.7952,
        "warnings": null
    },
    {
        "name": "SVN",
        "adpe": 9.923e-8,
        "pe": 8.4293,
        "gwp": 0.18329,
        "wue": 2.9769,
        "warnings": null
    },
    {
        "name": "SWE",
        "adpe": 7.771e-8,
        "pe": 4.73,
        "gwp": 0.03526,
        "wue": 6.0315,
        "warnings": null
    },
    {
        "name": "SWZ",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.13115,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SYC",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.55556,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "SYR",
        "adpe": 2.684e-8,
        "pe": 16.0882,
        "gwp": 0.70619,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TCA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.62963,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TCD",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.62162,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TGO",
        "adpe": 1.3426e-7,
        "pe": 5.912,
        "gwp": 0.42254,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "THA",
        "adpe": 5.696e-8,
        "pe": 9.0495,
        "gwp": 0.54574,
        "wue": 2.8902,
        "warnings": null
    },
    {
        "name": "TJK",
        "adpe": 1.5262e-7,
        "pe": 0.4791,
        "gwp": 0.07256,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TKM",
        "adpe": 1.3182e-7,
        "pe": 23.3003,
        "gwp": 1.30627,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TLS",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.66667,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TON",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.57143,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TTO",
        "adpe": 6.455e-8,
        "pe": 14.289,
        "gwp": 0.68168,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TUN",
        "adpe": 1.77e-8,
        "pe": 12.5148,
        "gwp": 0.56029,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "TUR",
        "adpe": 7.498e-8,
        "pe": 8.7855,
        "gwp": 0.47474,
        "wue": 4.9197,
        "warnings": null
    },
    {
        "name": "TWN",
        "adpe": 5.781e-8,
        "pe": 10.9587,
        "gwp": 0.63321,
        "wue": 1.4886,
        "warnings": null
    },
    {
        "name": "TZA",
        "adpe": 1.3226e-7,
        "pe": 5.8527,
        "gwp": 0.34502,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "UGA",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.05852,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "UKR",
        "adpe": 6.479e-8,
        "pe": 12.2117,
        "gwp": 0.25047,
        "wue": 2.1306,
        "warnings": null
    },
    {
        "name": "URY",
        "adpe": 1.0459e-7,
        "pe": 3.765,
        "gwp": 0.0804,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "USA",
        "adpe": 9.855e-8,
        "pe": 9.6884,
        "gwp": 0.3844,
        "wue": 3.1321,
        "warnings": null
    },
    {
        "name": "UZB",
        "adpe": 1.0368e-7,
        "pe": 12.9214,
        "gwp": 1,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "VCT",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.6,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "VEN",
        "adpe": 1.1281e-7,
        "pe": 4.9129,
        "gwp": 0.08586,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "VGB",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.64706,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "VIR",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.63235,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "VNM",
        "adpe": 9.456e-8,
        "pe": 6.9003,
        "gwp": 0.46073,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "VUT",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.5,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "WOR",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.45829,
        "wue": 3.908,
        "warnings": null
    },
    {
        "name": "WSM",
        "adpe": 1.349e-8,
        "pe": 2.5871,
        "gwp": 0.375,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-adpe-world",
            "electricity-mix-pe-world",
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "YEM",
        "adpe": 1.639e-8,
        "pe": 14.4784,
        "gwp": 0.59238,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ZAF",
        "adpe": 8.624e-8,
        "pe": 11.357,
        "gwp": 0.69929,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ZMB",
        "adpe": 1.6219e-7,
        "pe": 0.0899,
        "gwp": 0.11968,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    },
    {
        "name": "ZWE",
        "adpe": 1.095e-7,
        "pe": 7.7549,
        "gwp": 0.38402,
        "wue": 3.908,
        "warnings": [
            "electricity-mix-wue-world"
        ]
    }
];

Object.assign(exports, {ELECTRICITY_MIXES});

},
"data/models.generated.js": function(module, exports, require) {
"use strict";
const MODEL_ALIASES = [
    {
        "type": "alias",
        "provider": "anthropic",
        "name": "claude-haiku-4-5",
        "alias": "claude-haiku-4-5-20251001"
    },
    {
        "type": "alias",
        "provider": "anthropic",
        "name": "claude-sonnet-4-5",
        "alias": "claude-sonnet-4-5-20250929"
    },
    {
        "type": "alias",
        "provider": "anthropic",
        "name": "claude-opus-4-5",
        "alias": "claude-opus-4-5-20251101"
    },
    {
        "type": "alias",
        "provider": "openai",
        "name": "gpt-35-turbo",
        "alias": "gpt-3.5-turbo"
    },
    {
        "type": "alias",
        "provider": "openai",
        "name": "gpt-35-turbo-0125",
        "alias": "gpt-3.5-turbo-0125"
    },
    {
        "type": "alias",
        "provider": "openai",
        "name": "gpt-35-turbo-1106",
        "alias": "gpt-3.5-turbo-1106"
    },
    {
        "type": "alias",
        "provider": "openai",
        "name": "gpt-35-turbo-16k",
        "alias": "gpt-3.5-turbo-16k"
    },
    {
        "type": "alias",
        "provider": "openai",
        "name": "gpt-35-turbo-instruct-0914",
        "alias": "gpt-3.5-turbo-instruct-0914"
    },
    {
        "type": "alias",
        "provider": "openai",
        "name": "gpt-35-turbo-instruct",
        "alias": "gpt-3.5-turbo-instruct"
    }
];
const MODELS = [
    {
        "type": "model",
        "provider": "cohere",
        "name": "c4ai-aya-expanse-32b",
        "architecture": {
            "type": "dense",
            "parameters": 32.3
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/aya-expanse-32b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "c4ai-aya-vision-32b",
        "architecture": {
            "type": "dense",
            "parameters": 33.1
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/aya-vision-32b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-a-03-2025",
        "architecture": {
            "type": "dense",
            "parameters": 111
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-a-03-2025"
        ],
        "deployment": {
            "tps": 63,
            "ttft": 0.95
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-a-plus-05-2026",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 218,
                "active": 25
            }
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.cohere.com/docs/command-a-plus",
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/command-a-plus-05-2026-bf16",
            "https://cohere.com/blog/command-a-plus"
        ],
        "deployment": {
            "tps": 139.5,
            "ttft": 0.23
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-a-reasoning-08-2025",
        "architecture": {
            "type": "dense",
            "parameters": 111
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-a-03-2025"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-a-translate-08-2025",
        "architecture": {
            "type": "dense",
            "parameters": 111
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-a-03-2025"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-a-vision-07-2025",
        "architecture": {
            "type": "dense",
            "parameters": 112
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/command-a-vision-07-2025"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-r-08-2024",
        "architecture": {
            "type": "dense",
            "parameters": 32.3
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-r-08-2024"
        ],
        "deployment": {
            "tps": 23.5,
            "ttft": 0.32
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-r-plus-08-2024",
        "architecture": {
            "type": "dense",
            "parameters": 104
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-r-plus-08-2024"
        ],
        "deployment": {
            "tps": 8,
            "ttft": 0.65
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-r7b-12-2024",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-r7b-12-2024"
        ],
        "deployment": {
            "tps": 49,
            "ttft": 0.35
        }
    },
    {
        "type": "model",
        "provider": "cohere",
        "name": "command-r7b-arabic-02-2025",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://docs.cohere.com/docs/models",
            "https://huggingface.co/CohereLabs/c4ai-command-r7b-12-2024"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "databricks/dolly-v1-6b",
        "architecture": {
            "type": "dense",
            "parameters": 6
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/databricks/dolly-v1-6b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "databricks/dolly-v2-12b",
        "architecture": {
            "type": "dense",
            "parameters": 12
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/databricks/dolly-v2-12b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "databricks/dolly-v2-7b",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/databricks/dolly-v2-7b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "databricks/dolly-v2-3b",
        "architecture": {
            "type": "dense",
            "parameters": 3
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/databricks/dolly-v2-3b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "databricks/dbrx-base",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 132,
                "active": 36
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/databricks/dbrx-base"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "databricks/dbrx-instruct",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 132,
                "active": 36
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/databricks/dbrx-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-7B-v0.1",
        "architecture": {
            "type": "dense",
            "parameters": 7.24
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-7B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-7B-Instruct-v0.1",
        "architecture": {
            "type": "dense",
            "parameters": 7.24
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mixtral-8x7B-v0.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 46.7,
                "active": 12.9
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mixtral-8x7B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mixtral-8x7B-Instruct-v0.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 46.7,
                "active": 12.9
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mixtral-8x7B-Instruct-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-7B-Instruct-v0.2",
        "architecture": {
            "type": "dense",
            "parameters": 7.24
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.2"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mixtral-8x22B-v0.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mixtral-8x22B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mixtral-8x22B-Instruct-v0.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mixtral-8x22B-Instruct-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-7B-v0.3",
        "architecture": {
            "type": "dense",
            "parameters": 7.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-7B-v0.3"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-7B-Instruct-v0.3",
        "architecture": {
            "type": "dense",
            "parameters": 7.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.3"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Codestral-22B-v0.1",
        "architecture": {
            "type": "dense",
            "parameters": 22.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Codestral-22B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mathstral-7B-v0.1",
        "architecture": {
            "type": "dense",
            "parameters": 7.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mathstral-7B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-Nemo-Instruct-2407",
        "architecture": {
            "type": "dense",
            "parameters": 12.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-Nemo-Instruct-2407"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-Nemo-Base-2407",
        "architecture": {
            "type": "dense",
            "parameters": 12.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-Nemo-Base-2407"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistralai/Mistral-Large-Instruct-2407",
        "architecture": {
            "type": "dense",
            "parameters": 122.61
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistralai/Mistral-Large-Instruct-2407"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mistral-7B-v0.2",
        "architecture": {
            "type": "dense",
            "parameters": 7.24
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mistral-7B-v0.2"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mixtral-8x22B-v0.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mixtral-8x22B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mixtral-8x22B-v0.1-original",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mixtral-8x22B-v0.1-original"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mixtral-8x22B-v0.1-4bit",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mixtral-8x22B-v0.1-4bit"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mixtral-8x22B-v0.1-AWQ",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mixtral-8x22B-v0.1-AWQ"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mixtral-8x22B-Instruct-v0.1-4bit",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mixtral-8x22B-Instruct-v0.1-4bit"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/mixtral-8x22B-Instruct-v0.3-original",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/mixtral-8x22B-Instruct-v0.3-original"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/mixtral-8x22B-v0.3-original",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/mixtral-8x22B-v0.3-original"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/mixtral-8x22B-v0.3",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 140.6,
                "active": 39.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/mixtral-8x22B-v0.3"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Mistral-7B-Instruct-v0.3",
        "architecture": {
            "type": "dense",
            "parameters": 7.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Mistral-7B-Instruct-v0.3"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "mistral-community/Codestral-22B-v0.1",
        "architecture": {
            "type": "dense",
            "parameters": 22.25
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/mistral-community/Codestral-22B-v0.1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-8B",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-8B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-8B-Instruct",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-8B-Instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-70B",
        "architecture": {
            "type": "dense",
            "parameters": 70.55
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-70B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-70B-Instruct",
        "architecture": {
            "type": "dense",
            "parameters": 70.55
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-70B-Instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-405B",
        "architecture": {
            "type": "dense",
            "parameters": 405.85
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-405B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-405B-Instruct",
        "architecture": {
            "type": "dense",
            "parameters": 405.85
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-405B-Instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-405B-FP8",
        "architecture": {
            "type": "dense",
            "parameters": 405.87
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-405B-FP8"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3.1-405B-Instruct-FP8",
        "architecture": {
            "type": "dense",
            "parameters": 405.87
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3.1-405B-Instruct-FP8"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-Guard-3-8B",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-Guard-3-8B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-Guard-3-8B-INT8",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-Guard-3-8B-INT8"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Prompt-Guard-86M",
        "architecture": {
            "type": "dense",
            "parameters": 0.28
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Prompt-Guard-86M"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3-8B",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3-8B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3-8B-Instruct",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3-8B-Instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3-70B-Instruct",
        "architecture": {
            "type": "dense",
            "parameters": 70.55
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3-70B-Instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-3-70B",
        "architecture": {
            "type": "dense",
            "parameters": 70.55
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-3-70B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Meta-Llama-Guard-2-8B",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Meta-Llama-Guard-2-8B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-7b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 6.74
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-7b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-13b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 13.02
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-13b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-70b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 68.98
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-70b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-7b-chat-hf",
        "architecture": {
            "type": "dense",
            "parameters": 6.74
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-7b-chat-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-13b-chat-hf",
        "architecture": {
            "type": "dense",
            "parameters": 13.02
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-13b-chat-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-70b-chat-hf",
        "architecture": {
            "type": "dense",
            "parameters": 68.98
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-70b-chat-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-7b",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-7b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-13b",
        "architecture": {
            "type": "dense",
            "parameters": 13
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-13b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-70b",
        "architecture": {
            "type": "dense",
            "parameters": 70
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-70b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-7b-chat",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-7b-chat"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-13b-chat",
        "architecture": {
            "type": "dense",
            "parameters": 13
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-13b-chat"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/Llama-2-70b-chat",
        "architecture": {
            "type": "dense",
            "parameters": 70
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/Llama-2-70b-chat"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/LlamaGuard-7b",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/LlamaGuard-7b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-7b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-7b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-13b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 13
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-13b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-34b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 34
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-34b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-70b-hf",
        "architecture": {
            "type": "dense",
            "parameters": 70
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-70b-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-7b-Python-hf",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-7b-Python-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-34b-Python-hf",
        "architecture": {
            "type": "dense",
            "parameters": 34
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-34b-Python-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-13b-Python-hf",
        "architecture": {
            "type": "dense",
            "parameters": 13
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-13b-Python-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-70b-Python-hf",
        "architecture": {
            "type": "dense",
            "parameters": 70
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-70b-Python-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-7b-Instruct-hf",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-7b-Instruct-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-13b-Instruct-hf",
        "architecture": {
            "type": "dense",
            "parameters": 13
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-13b-Instruct-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-34b-Instruct-hf",
        "architecture": {
            "type": "dense",
            "parameters": 34
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-34b-Instruct-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "meta-llama/CodeLlama-70b-Instruct-hf",
        "architecture": {
            "type": "dense",
            "parameters": 70
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/meta-llama/CodeLlama-70b-Instruct-hf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "CohereForAI/aya-23-8B",
        "architecture": {
            "type": "dense",
            "parameters": 8.03
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/CohereForAI/aya-23-8B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "CohereForAI/aya-23-35B",
        "architecture": {
            "type": "dense",
            "parameters": 34.98
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/CohereForAI/aya-23-35B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "CohereForAI/c4ai-command-r-plus",
        "architecture": {
            "type": "dense",
            "parameters": 103.81
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/CohereForAI/c4ai-command-r-plus"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "CohereForAI/c4ai-command-r-plus-4bit",
        "architecture": {
            "type": "dense",
            "parameters": 55.05
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/CohereForAI/c4ai-command-r-plus-4bit"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "CohereForAI/c4ai-command-r-v01",
        "architecture": {
            "type": "dense",
            "parameters": 34.98
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/CohereForAI/c4ai-command-r-v01"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "CohereForAI/c4ai-command-r-v01-4bit",
        "architecture": {
            "type": "dense",
            "parameters": 19.05
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/CohereForAI/c4ai-command-r-v01-4bit"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-2b",
        "architecture": {
            "type": "dense",
            "parameters": 2.61
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-2b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-2b-it",
        "architecture": {
            "type": "dense",
            "parameters": 2.61
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-2b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-9b",
        "architecture": {
            "type": "dense",
            "parameters": 9.24
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-9b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-9b-it",
        "architecture": {
            "type": "dense",
            "parameters": 9.24
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-9b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-27b",
        "architecture": {
            "type": "dense",
            "parameters": 27.23
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-27b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-27b-it",
        "architecture": {
            "type": "dense",
            "parameters": 27.23
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-27b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-2b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-2b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-2b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-2b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-9b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 9
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-9b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-9b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 9
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-9b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-27b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 27
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-27b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-27b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 27
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-27b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-9b-keras",
        "architecture": {
            "type": "dense",
            "parameters": 9
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-9b-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2-instruct-9b-keras",
        "architecture": {
            "type": "dense",
            "parameters": 9
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2-instruct-9b-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-2b",
        "architecture": {
            "type": "dense",
            "parameters": 2.51
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-2b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b",
        "architecture": {
            "type": "dense",
            "parameters": 8.54
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-it",
        "architecture": {
            "type": "dense",
            "parameters": 8.54
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-it-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-it-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-2b-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-2b-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-2b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-2b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-2b-keras",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-2b-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-keras",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-7b-it-keras",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-7b-it-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-1.1-7b-it",
        "architecture": {
            "type": "dense",
            "parameters": 8.54
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-1.1-7b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-1.1-2b",
        "architecture": {
            "type": "dense",
            "parameters": 2.51
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-1.1-2b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-1.1-2b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-1.1-2b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-1.1-7b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-1.1-7b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-1.1-2b-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-1.1-2b-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/codegemma-1.1-7b-it-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/codegemma-1.1-7b-it-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-2b-it",
        "architecture": {
            "type": "dense",
            "parameters": 2.51
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-2b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-7b-it",
        "architecture": {
            "type": "dense",
            "parameters": 8.54
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-7b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-7b-it-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-7b-it-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-2b-it-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-2b-it-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-2b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-2b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-7b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-7b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b",
        "architecture": {
            "type": "dense",
            "parameters": 8.54
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it",
        "architecture": {
            "type": "dense",
            "parameters": 8.54
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b",
        "architecture": {
            "type": "dense",
            "parameters": 2.51
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it",
        "architecture": {
            "type": "dense",
            "parameters": 2.51
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-GGUF",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-GGUF"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-quant-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-quant-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-quant-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-quant-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-pytorch",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-pytorch"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-flax",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-flax"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-flax",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-flax"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-flax",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-flax"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-flax",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-flax"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-keras",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-keras",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-keras",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-keras",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-sfp-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-sfp-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-sfp-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-sfp-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-7b-it-sfp-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-7b-it-sfp-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-sfp-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-sfp-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-cpp",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-cpp"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-2b-it-keras",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-2b-it-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-7b-it-keras",
        "architecture": {
            "type": "dense",
            "parameters": 7
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-7b-it-keras"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-1.1-2b-it-tflite",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-1.1-2b-it-tflite"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "google/gemma-2b-it-tflite",
        "architecture": {
            "type": "dense",
            "parameters": 2
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/google/gemma-2b-it-tflite"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/phi-1",
        "architecture": {
            "type": "dense",
            "parameters": 1.42
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/phi-1"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/phi-1_5",
        "architecture": {
            "type": "dense",
            "parameters": 1.42
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/phi-1_5"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-mini-4k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 3.82
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-mini-4k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-mini-128k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 3.82
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-mini-128k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-small-8k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 7.39
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-small-8k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-small-128k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 7.39
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-small-128k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-4k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-4k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-128k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-128k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-vision-128k-instruct",
        "architecture": {
            "type": "dense",
            "parameters": 4.15
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-vision-128k-instruct"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-mini-4k-instruct-onnx",
        "architecture": {
            "type": "dense",
            "parameters": 3.82
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-onnx"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-mini-4k-instruct-onnx-web",
        "architecture": {
            "type": "dense",
            "parameters": 3.82
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-onnx-web"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-mini-128k-instruct-onnx",
        "architecture": {
            "type": "dense",
            "parameters": 3.82
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-mini-128k-instruct-onnx"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-small-8k-instruct-onnx-cuda",
        "architecture": {
            "type": "dense",
            "parameters": 7.39
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-small-8k-instruct-onnx-cuda"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-small-128k-instruct-onnx-cuda",
        "architecture": {
            "type": "dense",
            "parameters": 7.39
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-small-128k-instruct-onnx-cuda"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-4k-instruct-onnx-cpu",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-4k-instruct-onnx-cpu"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-4k-instruct-onnx-cuda",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-4k-instruct-onnx-cuda"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-4k-instruct-onnx-directml",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-4k-instruct-onnx-directml"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-128k-instruct-onnx-cpu",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-128k-instruct-onnx-cpu"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-128k-instruct-onnx-cuda",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-128k-instruct-onnx-cuda"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-medium-128k-instruct-onnx-directml",
        "architecture": {
            "type": "dense",
            "parameters": 13.96
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-medium-128k-instruct-onnx-directml"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-vision-128k-instruct-onnx-cpu",
        "architecture": {
            "type": "dense",
            "parameters": 4.15
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-vision-128k-instruct-onnx-cpu"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-vision-128k-instruct-onnx-cuda",
        "architecture": {
            "type": "dense",
            "parameters": 4.15
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-vision-128k-instruct-onnx-cuda"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-vision-128k-instruct-onnx-directml",
        "architecture": {
            "type": "dense",
            "parameters": 4.15
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-vision-128k-instruct-onnx-directml"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "microsoft/Phi-3-mini-4k-instruct-gguf",
        "architecture": {
            "type": "dense",
            "parameters": 3.82
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-gguf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "openai/gpt-oss-120b",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 117,
                "active": 5.1
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/openai/gpt-oss-120b",
            "https://platform.openai.com/docs/models/gpt-oss-120b",
            "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "huggingface_hub",
        "name": "openai/gpt-oss-20b",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 21,
                "active": 3.6
            }
        },
        "warnings": null,
        "sources": [
            "https://huggingface.co/openai/gpt-oss-20b",
            "https://platform.openai.com/docs/models/gpt-oss-20b",
            "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "codestral-2508",
        "architecture": {
            "type": "dense",
            "parameters": 22.2
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/codestral"
        ],
        "deployment": {
            "tps": 44.5,
            "ttft": 0.31
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "codestral-latest",
        "architecture": {
            "type": "dense",
            "parameters": 22.2
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/codestral"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "glm-5-2",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 744,
                "active": 40
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/zai-glm-5-2",
            "https://github.com/zai-org/GLM-5"
        ],
        "deployment": {
            "tps": 57.5,
            "ttft": 0.64
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "labs-leanstral-1-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 119,
                "active": 6.5
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/leanstral-1-5",
            "https://mistral.ai/news/leanstral-1-5/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "labs-leanstral-1-5-1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 119,
                "active": 6.5
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/leanstral-1-5",
            "https://mistral.ai/news/leanstral-1-5/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "magistral-medium-latest",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 70,
                "max": 120
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "magistral-small-latest",
        "architecture": {
            "type": "dense",
            "parameters": 23.6
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "ministral-14b-2512",
        "architecture": {
            "type": "dense",
            "parameters": 14
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": 24.5,
            "ttft": 0.6
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "ministral-14b-latest",
        "architecture": {
            "type": "dense",
            "parameters": 14
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "ministral-3b-2512",
        "architecture": {
            "type": "dense",
            "parameters": 3.32
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/ministraux"
        ],
        "deployment": {
            "tps": 33,
            "ttft": 0.36
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "ministral-3b-latest",
        "architecture": {
            "type": "dense",
            "parameters": 3.32
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/ministraux"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "ministral-8b-2512",
        "architecture": {
            "type": "dense",
            "parameters": 8.02
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/ministraux"
        ],
        "deployment": {
            "tps": 42.5,
            "ttft": 0.34
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "ministral-8b-latest",
        "architecture": {
            "type": "dense",
            "parameters": 8.02
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/ministraux"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-code-fim-latest",
        "architecture": {
            "type": "dense",
            "parameters": 22.2
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/codestral"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-large-2512",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 675,
                "active": 41
            }
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/models/mistral-large-3-25-12",
            "https://mistral.ai/news/mistral-3/",
            "https://huggingface.co/mistralai/Mistral-Large-3-675B-Instruct-2512"
        ],
        "deployment": {
            "tps": 16,
            "ttft": 0.64
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-large-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 675,
                "active": 41
            }
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/models/mistral-large-3-25-12",
            "https://mistral.ai/news/mistral-3/",
            "https://huggingface.co/mistralai/Mistral-Large-3-675B-Instruct-2512"
        ],
        "deployment": {
            "tps": 42.5,
            "ttft": 0.64
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-medium",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 70,
                "max": 120
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-medium-2604",
        "architecture": {
            "type": "dense",
            "parameters": 128
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04",
            "https://huggingface.co/mistralai/Mistral-Medium-3.5-128B"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-medium-3",
        "architecture": {
            "type": "dense",
            "parameters": 128
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04",
            "https://huggingface.co/mistralai/Mistral-Medium-3.5-128B"
        ],
        "deployment": {
            "tps": 103.2,
            "ttft": 0.36
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-medium-3-5",
        "architecture": {
            "type": "dense",
            "parameters": 128
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04",
            "https://huggingface.co/mistralai/Mistral-Medium-3.5-128B"
        ],
        "deployment": {
            "tps": 27,
            "ttft": 0.36
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-medium-3.5",
        "architecture": {
            "type": "dense",
            "parameters": 128
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04",
            "https://huggingface.co/mistralai/Mistral-Medium-3.5-128B"
        ],
        "deployment": {
            "tps": 27,
            "ttft": 0.36
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-medium-latest",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 70,
                "max": 120
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-small-2603",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 119,
                "active": 8
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/mistral-small-4"
        ],
        "deployment": {
            "tps": 94.2,
            "ttft": 0.39
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "mistral-small-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 119,
                "active": 8
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/getting-started/models/",
            "https://mistral.ai/news/mistral-small-4"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "voxtral-mini-2602",
        "architecture": {
            "type": "dense",
            "parameters": 4.68
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "voxtral-mini-latest",
        "architecture": {
            "type": "dense",
            "parameters": 4.68
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "voxtral-small-2507",
        "architecture": {
            "type": "dense",
            "parameters": 24.3
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "voxtral-small-latest",
        "architecture": {
            "type": "dense",
            "parameters": 24.3
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://docs.mistral.ai/getting-started/models/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "zai-glm-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 744,
                "active": 40
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/zai-glm-5-2",
            "https://github.com/zai-org/GLM-5"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "zai-glm-5-2",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 744,
                "active": 40
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/zai-glm-5-2",
            "https://github.com/zai-org/GLM-5"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "zai-glm-5-3",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 744,
                "active": 40
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/zai-glm-5-2",
            "https://github.com/zai-org/GLM-5"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "mistralai",
        "name": "zai-glm-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 744,
                "active": 40
            }
        },
        "warnings": null,
        "sources": [
            "https://docs.mistral.ai/models/zai-glm-5-2",
            "https://github.com/zai-org/GLM-5"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-fable-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1340,
                "active": {
                    "min": 134,
                    "max": 400
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.claude.com/docs/en/models/fable-5/overview",
            "https://platform.claude.com/docs/en/models/overview"
        ],
        "deployment": {
            "tps": 42,
            "ttft": 3.52
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-fable-5-1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1340,
                "active": {
                    "min": 134,
                    "max": 400
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.claude.com/docs/en/models/fable-5-1/overview",
            "https://platform.claude.com/docs/en/models/overview"
        ],
        "deployment": {
            "tps": 53,
            "ttft": 5.96
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-haiku-4-5-20251001",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 10,
                "max": 35
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 60,
            "ttft": 0.61
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-opus-4-5-20251101",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 670,
                "active": {
                    "min": 67,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 33,
            "ttft": 1.24
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-opus-4-6",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 670,
                "active": {
                    "min": 67,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 36,
            "ttft": 1.69
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-opus-4-7",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 670,
                "active": {
                    "min": 67,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 53,
            "ttft": 1.35
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-opus-4-8",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 670,
                "active": {
                    "min": 67,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 108.5,
            "ttft": 1.01
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-opus-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 670,
                "active": {
                    "min": 67,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.claude.com/docs/en/models/opus-5/overview",
            "https://platform.claude.com/docs/en/models/overview"
        ],
        "deployment": {
            "tps": 20.5,
            "ttft": 1.96
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-opus-5-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 670,
                "active": {
                    "min": 70,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.claude.com/docs/en/models/opus-5-5/overview",
            "https://platform.claude.com/docs/en/models/overview"
        ],
        "deployment": {
            "tps": 75.5,
            "ttft": 3.43
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-sonnet-4-5-20250929",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 44,
            "ttft": 1.18
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-sonnet-4-6",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://docs.anthropic.com/en/docs/about-claude/models"
        ],
        "deployment": {
            "tps": 39,
            "ttft": 1.37
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-sonnet-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 293,
                "active": {
                    "min": 29,
                    "max": 88
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.claude.com/docs/en/models/sonnet-5/overview",
            "https://platform.claude.com/docs/en/models/overview"
        ],
        "deployment": {
            "tps": 16,
            "ttft": 1.13
        }
    },
    {
        "type": "model",
        "provider": "anthropic",
        "name": "claude-sonnet-5-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 293,
                "active": {
                    "min": 29,
                    "max": 88
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
            "https://www.anthropic.com/claude-sonnet-5-5"
        ],
        "deployment": {
            "tps": 91,
            "ttft": 3.35
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-2.5-flash",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 70.5,
            "ttft": 0.87
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-2.5-flash-image",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": 13.48
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-2.5-flash-lite",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 87.5,
            "ttft": 0.78
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-2.5-pro",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 2000,
                "active": {
                    "min": 200,
                    "max": 600
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 88,
            "ttft": 2.45
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3-flash-preview",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 100,
                    "max": 300
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 67,
            "ttft": 2.04
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3-pro-image-preview",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1200,
                "active": {
                    "min": 120,
                    "max": 360
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.1-flash-image-preview",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1200,
                "active": {
                    "min": 120,
                    "max": 360
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.1-flash-lite",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 30,
                "max": 105
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 36,
            "ttft": 1.02
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.1-flash-lite-preview",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 30,
                "max": 105
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.1-pro-preview",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1200,
                "active": {
                    "min": 120,
                    "max": 360
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 56,
            "ttft": 48.34
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.1-pro-preview-customtools",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1200,
                "active": {
                    "min": 120,
                    "max": 360
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.5-flash",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 900,
                "active": {
                    "min": 90,
                    "max": 240
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash",
            "https://deepmind.google/models/model-cards/gemini-3-5-flash/",
            "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/"
        ],
        "deployment": {
            "tps": 84.5,
            "ttft": 1.82
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.5-flash-lite",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 30,
                "max": 105
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": 62,
            "ttft": 1.11
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.6-flash",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 750,
                "active": {
                    "min": 75,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash",
            "https://deepmind.google/models/model-cards/gemini-3-6-flash/"
        ],
        "deployment": {
            "tps": 106,
            "ttft": 2.06
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.7-flash",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 750,
                "active": {
                    "min": 75,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash",
            "https://deepmind.google/models/model-cards/gemini-3-6-flash/"
        ],
        "deployment": {
            "tps": 86,
            "ttft": 2.39
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-3.8-flash",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 750,
                "active": {
                    "min": 75,
                    "max": 200
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash",
            "https://deepmind.google/models/model-cards/gemini-3-6-flash/"
        ],
        "deployment": {
            "tps": 37,
            "ttft": 2.64
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-flash-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-flash-lite-latest",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemini-pro-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 2000,
                "active": {
                    "min": 200,
                    "max": 600
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemini-api/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemma-4-26b-a4b-it",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 26,
                "active": 4
            }
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemma/docs/core/model_card_4",
            "https://huggingface.co/google/gemma-4-26B-A4B-it",
            "https://deepmind.google/models/gemma/gemma-4/"
        ],
        "deployment": {
            "tps": 24,
            "ttft": 0.86
        }
    },
    {
        "type": "model",
        "provider": "google_genai",
        "name": "gemma-4-31b-it",
        "architecture": {
            "type": "dense",
            "parameters": 31
        },
        "warnings": [
            "model-arch-multimodal"
        ],
        "sources": [
            "https://ai.google.dev/gemma/docs/core/model_card_4",
            "https://huggingface.co/google/gemma-4-31B-it",
            "https://deepmind.google/models/gemma/gemma-4/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "chat-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 900,
                "active": {
                    "min": 90,
                    "max": 300
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/introducing-gpt-5-5/",
            "https://developers.openai.com/api/docs/models/gpt-5.5",
            "https://inferencebench.io/models/proprietary/gpt-5-5/"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-3.5-turbo",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 20,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-3-5-turbo"
        ],
        "deployment": {
            "tps": 20,
            "ttft": 0.67
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-3.5-turbo-0125",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 20,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-3-5-turbo"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-3.5-turbo-1106",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 20,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-3-5-turbo"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-3.5-turbo-16k",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 20,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-3-5-turbo"
        ],
        "deployment": {
            "tps": 7.5,
            "ttft": 1.07
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-3.5-turbo-instruct",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 20,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-3-5-turbo"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-3.5-turbo-instruct-0914",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 20,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-3-5-turbo"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1760,
                "active": {
                    "min": 176,
                    "max": 528
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4-turbo-and-gpt-4"
        ],
        "deployment": {
            "tps": 38,
            "ttft": 0.92
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4-0613",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1760,
                "active": {
                    "min": 176,
                    "max": 528
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4-turbo-and-gpt-4"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4-turbo",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 880,
                "active": {
                    "min": 88,
                    "max": 264
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4-turbo-and-gpt-4"
        ],
        "deployment": {
            "tps": 7.5,
            "ttft": 1.17
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4-turbo-2024-04-09",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 880,
                "active": {
                    "min": 88,
                    "max": 264
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4-turbo-and-gpt-4"
        ],
        "deployment": {
            "tps": 7.5,
            "ttft": 1.17
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 352,
                "active": {
                    "min": 35,
                    "max": 106
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 45,
            "ttft": 0.95
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4.1-2025-04-14",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 352,
                "active": {
                    "min": 35,
                    "max": 106
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 45,
            "ttft": 0.95
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4.1-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 40,
                "max": 112
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 49,
            "ttft": 0.95
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4.1-mini-2025-04-14",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 40,
                "max": 112
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 49,
            "ttft": 0.95
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4.1-nano",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 10,
                "max": 37
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 69,
            "ttft": 0.97
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4.1-nano-2025-04-14",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 10,
                "max": 37
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 69,
            "ttft": 0.98
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o"
        ],
        "deployment": {
            "tps": 41,
            "ttft": 0.65
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-2024-05-13",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o"
        ],
        "deployment": {
            "tps": 70,
            "ttft": 1.33
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-2024-08-06",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o"
        ],
        "deployment": {
            "tps": 10,
            "ttft": 2.21
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-2024-11-20",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o"
        ],
        "deployment": {
            "tps": 34,
            "ttft": 0.86
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": 58,
            "ttft": 0.53
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-2024-07-18",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": 43,
            "ttft": 0.65
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-search-preview",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-search-preview-2025-03-11",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-transcribe",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-transcribe-2025-03-20",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-transcribe-2025-12-15",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-tts",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-tts-2025-03-20",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-mini-tts-2025-12-15",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-search-preview",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-4o-search-preview-2025-03-11",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#gpt-4o"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 59,
            "ttft": 3.02
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-2025-08-07",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 59,
            "ttft": 3.02
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-chat-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-codex",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 25,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 76.5,
            "ttft": 4.57
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-mini-2025-08-07",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 25,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 76.5,
            "ttft": 4.57
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-nano",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 5,
                "max": 18.5
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 84.5,
            "ttft": 1.57
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-nano-2025-08-07",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 5,
                "max": 18.5
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 84.5,
            "ttft": 1.57
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-pro",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 3600,
                "active": {
                    "min": 360,
                    "max": 1080
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 2,
            "ttft": 17.77
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-pro-2025-10-06",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 3600,
                "active": {
                    "min": 360,
                    "max": 1080
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 2,
            "ttft": 17.77
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-search-api",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5-search-api-2025-10-14",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 37.8,
            "ttft": 1.15
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.1-2025-11-13",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 37.8,
            "ttft": 1.15
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.1-chat-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.1-codex",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.1-codex-max",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 300,
                "active": {
                    "min": 30,
                    "max": 90
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.1-codex-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 25,
                "max": 70
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.2",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 420,
                "active": {
                    "min": 42,
                    "max": 126
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 48,
            "ttft": 3.45
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.2-2025-12-11",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 420,
                "active": {
                    "min": 42,
                    "max": 126
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 48,
            "ttft": 3.45
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.2-chat-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 420,
                "active": {
                    "min": 42,
                    "max": 126
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.2-codex",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 420,
                "active": {
                    "min": 42,
                    "max": 126
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.2-pro",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 5040,
                "active": {
                    "min": 504,
                    "max": 1512
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 15,
            "ttft": 11.3
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.2-pro-2025-12-11",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 5040,
                "active": {
                    "min": 504,
                    "max": 1512
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 15,
            "ttft": 11.3
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.3-chat-latest",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 420,
                "active": {
                    "min": 42,
                    "max": 126
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.3-codex",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 420,
                "active": {
                    "min": 42,
                    "max": 126
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 32.2,
            "ttft": 2.11
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 450,
                "active": {
                    "min": 45,
                    "max": 150
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 58,
            "ttft": 1.69
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-2026-03-05",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 450,
                "active": {
                    "min": 45,
                    "max": 150
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 58,
            "ttft": 1.69
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 56,
                "max": 158
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 71,
            "ttft": 0.8
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-mini-2026-03-17",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 56,
                "max": 158
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 71,
            "ttft": 0.8
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-nano",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 15,
                "max": 58
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 51.2,
            "ttft": 1.28
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-nano-2026-03-17",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 15,
                "max": 58
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 51.2,
            "ttft": 1.28
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-pro",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 5400,
                "active": {
                    "min": 540,
                    "max": 1800
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 2,
            "ttft": 5.57
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.4-pro-2026-03-05",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 5400,
                "active": {
                    "min": 540,
                    "max": 1800
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models"
        ],
        "deployment": {
            "tps": 2,
            "ttft": 5.57
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.5",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 900,
                "active": {
                    "min": 90,
                    "max": 300
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/introducing-gpt-5-5/",
            "https://developers.openai.com/api/docs/models/gpt-5.5",
            "https://inferencebench.io/models/proprietary/gpt-5-5/"
        ],
        "deployment": {
            "tps": 47,
            "ttft": 2.16
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.5-2026-04-23",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 900,
                "active": {
                    "min": 90,
                    "max": 300
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/introducing-gpt-5-5/",
            "https://developers.openai.com/api/docs/models/gpt-5.5",
            "https://inferencebench.io/models/proprietary/gpt-5-5/"
        ],
        "deployment": {
            "tps": 47,
            "ttft": 2.16
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.5-pro",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 5400,
                "active": {
                    "min": 540,
                    "max": 1800
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/introducing-gpt-5-5/",
            "https://developers.openai.com/api/docs/models/gpt-5.5-pro",
            "https://www.swfte.com/research/gpt-5-5"
        ],
        "deployment": {
            "tps": 5,
            "ttft": 3.45
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.5-pro-2026-04-23",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 5400,
                "active": {
                    "min": 540,
                    "max": 1800
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/introducing-gpt-5-5/",
            "https://developers.openai.com/api/docs/models/gpt-5.5-pro",
            "https://www.swfte.com/research/gpt-5-5"
        ],
        "deployment": {
            "tps": 5,
            "ttft": 3.45
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.6-luna",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 180,
                "active": {
                    "min": 18,
                    "max": 60
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/gpt-5-6/",
            "https://developers.openai.com/api/docs/models/gpt-5.6-luna"
        ],
        "deployment": {
            "tps": 55,
            "ttft": 1.99
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.6-sol",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 900,
                "active": {
                    "min": 90,
                    "max": 300
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/gpt-5-6/",
            "https://developers.openai.com/api/docs/models/gpt-5.6-sol"
        ],
        "deployment": {
            "tps": 44,
            "ttft": 2.98
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-5.6-terra",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 450,
                "active": {
                    "min": 45,
                    "max": 150
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/gpt-5-6/",
            "https://developers.openai.com/api/docs/models/gpt-5.6-terra"
        ],
        "deployment": {
            "tps": 52,
            "ttft": 2.26
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-6-astra",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 1500,
                "active": {
                    "min": 150,
                    "max": 500
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://openai.com/index/gpt-6-astra/",
            "https://developers.openai.com/api/docs/models/gpt-6-astra"
        ],
        "deployment": {
            "tps": 35,
            "ttft": 4.2
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-6-luna",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 38,
                "active": {
                    "min": 3.8,
                    "max": 11
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://developers.openai.com/api/docs/changelog",
            "https://developers.openai.com/api/docs/models/gpt-6-luna"
        ],
        "deployment": {
            "tps": 68,
            "ttft": 2.17
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-6-sol",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 375,
                "active": {
                    "min": 38,
                    "max": 112
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://developers.openai.com/api/docs/changelog",
            "https://developers.openai.com/api/docs/models/gpt-6-sol"
        ],
        "deployment": {
            "tps": 60,
            "ttft": 2.04
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "gpt-6.1-sol",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 375,
                "active": {
                    "min": 38,
                    "max": 112
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://developers.openai.com/api/docs/changelog",
            "https://developers.openai.com/api/docs/models/gpt-6.1-sol"
        ],
        "deployment": {
            "tps": 46,
            "ttft": 3.45
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o1",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o1"
        ],
        "deployment": {
            "tps": 6,
            "ttft": 1.09
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o1-2024-12-17",
        "architecture": {
            "type": "moe",
            "parameters": {
                "total": 440,
                "active": {
                    "min": 44,
                    "max": 132
                }
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o1"
        ],
        "deployment": {
            "tps": 6,
            "ttft": 1.09
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o3-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o3-mini"
        ],
        "deployment": {
            "tps": 92,
            "ttft": 3.06
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o3-mini-2025-01-31",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o3-mini"
        ],
        "deployment": {
            "tps": 92,
            "ttft": 3.06
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o4-mini",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o3-mini"
        ],
        "deployment": {
            "tps": 92,
            "ttft": 2.93
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o4-mini-2025-04-16",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o3-mini"
        ],
        "deployment": {
            "tps": 92,
            "ttft": 2.93
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o4-mini-deep-research",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o3-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    },
    {
        "type": "model",
        "provider": "openai",
        "name": "o4-mini-deep-research-2025-06-26",
        "architecture": {
            "type": "dense",
            "parameters": {
                "min": 8,
                "max": 28
            }
        },
        "warnings": [
            "model-arch-not-released",
            "model-arch-multimodal"
        ],
        "sources": [
            "https://platform.openai.com/docs/models#o3-mini"
        ],
        "deployment": {
            "tps": null,
            "ttft": null
        }
    }
];

Object.assign(exports, {MODEL_ALIASES, MODELS});

},
"data/schema.js": function(module, exports, require) {
"use strict";

},
"data/source.generated.js": function(module, exports, require) {
"use strict";
const ECOLOGITS_VERSION = "0.11.2";
const ECOLOGITS_GIT_SHA = "c739e8d61f6a12a85864adb698ab85623fe70f3c";
const ECOLOGITS_SYNCED_AT = "2026-10-02";

Object.assign(exports, {ECOLOGITS_VERSION, ECOLOGITS_GIT_SHA, ECOLOGITS_SYNCED_AT});

},
"electricity_mix_repository.js": function(module, exports, require) {
"use strict";
const {ELECTRICITY_MIXES} = require("data/electricity_mixes.generated.js");
const {EcoLogitsValueError} = require("exceptions.js");
const {warningFromCode} = require("status_messages.js");
class ElectricityMix {
    zone;
    adpe;
    pe;
    gwp;
    wue;
    warnings;
    constructor(fields){
        this.zone = fields.zone;
        this.adpe = fields.adpe;
        this.pe = fields.pe;
        this.gwp = fields.gwp;
        this.wue = fields.wue;
        this.warnings = fields.warnings ?? [];
    }
    get hasWarnings() {
        return this.warnings.length > 0;
    }
    static fromJSON(data) {
        return new ElectricityMix({
            zone: data.name,
            adpe: Number(data.adpe),
            pe: Number(data.pe),
            gwp: Number(data.gwp),
            wue: Number(data.wue),
            warnings: data.warnings === null || data.warnings === undefined ? [] : data.warnings.map((code)=>warningFromCode(code))
        });
    }
}
class ElectricityMixRepository {
    mixesByZone = new Map();
    constructor(electricityMixes){
        for (const mix of electricityMixes){
            if (this.mixesByZone.has(mix.zone)) {
                throw new EcoLogitsValueError(`duplicated electricity mix with: ${mix.zone}`);
            }
            this.mixesByZone.set(mix.zone, mix);
        }
    }
    findElectricityMix(zone) {
        return this.mixesByZone.get(zone);
    }
    listElectricityMixes() {
        return [
            ...this.mixesByZone.values()
        ];
    }
    static fromData(data) {
        const mixList = (data.electricity_mixes ?? []).map((mix)=>ElectricityMix.fromJSON(mix));
        if (mixList.length === 0) {
            throw new EcoLogitsValueError("Cannot initialize on an empty electricity mix repository.");
        }
        return new ElectricityMixRepository(mixList);
    }
    static fromGenerated() {
        return ElectricityMixRepository.fromData({
            electricity_mixes: [
                ...ELECTRICITY_MIXES
            ]
        });
    }
}
const electricityMixes = ElectricityMixRepository.fromGenerated();

Object.assign(exports, {ElectricityMix, ElectricityMixRepository, electricityMixes});

},
"exceptions.js": function(module, exports, require) {
"use strict";
class EcoLogitsError extends Error {
    constructor(message){
        super(message);
        this.name = new.target.name;
    }
}
class TracerInitializationError extends EcoLogitsError {
}
class ModelingError extends EcoLogitsError {
}
class EcoLogitsValueError extends EcoLogitsError {
}

Object.assign(exports, {EcoLogitsError, TracerInitializationError, ModelingError, EcoLogitsValueError});

},
"impacts/dag.js": function(module, exports, require) {
"use strict";
const {EcoLogitsValueError} = require("exceptions.js");
class DAG {
    definitions = new Map();
    cachedOrder = null;
    asset(definition) {
        if (this.definitions.has(definition.name)) {
            throw new EcoLogitsValueError(`duplicated asset with: ${definition.name}`);
        }
        this.definitions.set(definition.name, definition);
        this.cachedOrder = null;
    }
    order() {
        if (this.cachedOrder !== null) {
            return this.cachedOrder;
        }
        const names = [
            ...this.definitions.keys()
        ];
        const indegree = new Map();
        const dependents = new Map();
        for (const name of names){
            const definition = this.definitions.get(name);
            if (definition === undefined) {
                continue;
            }
            let degree = 0;
            for (const dep of definition.deps){
                if (!this.definitions.has(dep)) {
                    continue;
                }
                degree += 1;
                const list = dependents.get(dep);
                if (list === undefined) {
                    dependents.set(dep, [
                        name
                    ]);
                } else {
                    list.push(name);
                }
            }
            indegree.set(name, degree);
        }
        const ready = names.filter((name)=>indegree.get(name) === 0);
        const order = [];
        while(ready.length > 0){
            const name = ready.shift();
            order.push(name);
            for (const dependent of dependents.get(name) ?? []){
                const remaining = (indegree.get(dependent) ?? 0) - 1;
                indegree.set(dependent, remaining);
                if (remaining === 0) {
                    ready.push(dependent);
                }
            }
        }
        if (order.length !== names.length) {
            throw new EcoLogitsValueError("cycle detected in DAG");
        }
        this.cachedOrder = order;
        return order;
    }
    execute(inputs) {
        const results = {
            ...inputs
        };
        for (const name of this.order()){
            if (Object.hasOwn(results, name)) {
                continue;
            }
            const definition = this.definitions.get(name);
            if (definition === undefined) {
                continue;
            }
            const resolved = {};
            for (const dep of definition.deps){
                const value = results[dep];
                if (value !== null && value !== undefined) {
                    resolved[dep] = value;
                }
            }
            results[name] = definition.compute(resolved);
        }
        return results;
    }
}

Object.assign(exports, {DAG});

},
"impacts/llm.js": function(module, exports, require) {
"use strict";
const {EcoLogitsValueError, ModelingError} = require("exceptions.js");
const {add, div, lowerBound, lt, mul, upperBound} = require("utils/arithmetic.js");
const {isRangeValue, RangeValue} = require("utils/range_value.js");
const {DAG} = require("impacts/dag.js");
const {ADPe, Embodied, Energy, GWP, Impacts, PE, Usage, WCF} = require("impacts/modeling.js");
const MODEL_QUANTIZATION_BITS = 16;
const GPU_ENERGY_ALPHA = 1.1665273170451914e-6;
const GPU_ENERGY_BETA = -0.011205921025579175;
const GPU_ENERGY_GAMMA = 4.052928146734005e-5;
const LATENCY_ALPHA = 0.0006785088094353663;
const LATENCY_BETA = 0.0003119310311688259;
const LATENCY_GAMMA = 0.019473717579473387;
const GPU_MEMORY = 80;
const GPU_EMBODIED_IMPACT_GWP = 273;
const GPU_EMBODIED_IMPACT_ADPE = 0.00895;
const GPU_EMBODIED_IMPACT_PE = 3721;
const SERVER_GPUS = 8;
const SERVER_POWER = 1.2;
const SERVER_EMBODIED_IMPACT_GWP = 5700;
const SERVER_EMBODIED_IMPACT_ADPE = 0.37;
const SERVER_EMBODIED_IMPACT_PE = 70000;
const HARDWARE_LIFESPAN = 3 * 365 * 24 * 60 * 60;
const BATCH_SIZE = 64;
const num = (value)=>value;
const vor = (value)=>value;
function requireNumber(value) {
    if (isRangeValue(value)) {
        throw new TypeError(`Expected a scalar but received a range: ${value.toString()}`);
    }
    return value;
}
const dag = new DAG();
dag.asset({
    name: "gpu_energy",
    deps: [
        "model_active_parameter_count",
        "output_token_count",
        "batch_size",
        "gpu_energy_alpha",
        "gpu_energy_beta",
        "gpu_energy_gamma"
    ],
    compute: ({ model_active_parameter_count: activeParameterCount, output_token_count: outputTokenCount, batch_size: batchSize, gpu_energy_alpha: gpuEnergyAlpha, gpu_energy_beta: gpuEnergyBeta, gpu_energy_gamma: gpuEnergyGamma })=>{
        const scale = num(gpuEnergyAlpha) * Math.exp(num(gpuEnergyBeta) * num(batchSize));
        const energyPerToken = div(add(mul(scale, vor(activeParameterCount)), num(gpuEnergyGamma)), 1000);
        return mul(num(outputTokenCount), energyPerToken);
    }
});
dag.asset({
    name: "generation_latency",
    deps: [
        "model_active_parameter_count",
        "output_token_count",
        "batch_size",
        "latency_alpha",
        "latency_beta",
        "latency_gamma",
        "request_latency",
        "tps",
        "ttft"
    ],
    compute: ({ model_active_parameter_count: activeParameterCount, output_token_count: outputTokenCount, batch_size: batchSize, latency_alpha: latencyAlpha, latency_beta: latencyBeta, latency_gamma: latencyGamma, request_latency: requestLatency, tps, ttft })=>{
        let latencyPerToken;
        if (tps === null || tps === undefined) {
            latencyPerToken = add(add(mul(num(latencyAlpha), vor(activeParameterCount)), num(latencyBeta) * num(batchSize)), num(latencyGamma));
        } else if (num(tps) === 0) {
            throw new ModelingError("Cannot derive a latency from tps = 0; the deployment data for this model is invalid. " + "The Python implementation raises ZeroDivisionError for the same input.");
        } else {
            latencyPerToken = 1 / num(tps);
        }
        const firstTokenLatency = ttft === null || ttft === undefined ? 0 : num(ttft);
        const gpuLatency = add(mul(num(outputTokenCount), latencyPerToken), firstTokenLatency);
        return lt(num(requestLatency), gpuLatency) ? num(requestLatency) : gpuLatency;
    }
});
dag.asset({
    name: "model_required_memory",
    deps: [
        "model_total_parameter_count",
        "model_quantization_bits"
    ],
    compute: ({ model_total_parameter_count: totalParameterCount, model_quantization_bits: quantizationBits })=>div(mul(mul(1.2, vor(totalParameterCount)), num(quantizationBits)), 8)
});
dag.asset({
    name: "gpu_required_count",
    deps: [
        "model_required_memory",
        "gpu_memory"
    ],
    compute: ({ model_required_memory: requiredMemory, gpu_memory: gpuMemory })=>{
        const gpuCount = Math.ceil(requireNumber(div(vor(requiredMemory), num(gpuMemory))));
        if (!(gpuCount >= 1) || !Number.isFinite(gpuCount)) {
            throw new EcoLogitsValueError("Cannot size the GPU set: the required GPU count must be a positive, finite " + "number. The Python implementation raises for the same input.");
        }
        return 2 ** Math.ceil(Math.log2(gpuCount));
    }
});
dag.asset({
    name: "server_energy",
    deps: [
        "generation_latency",
        "server_power",
        "server_gpu_count",
        "gpu_required_count",
        "batch_size"
    ],
    compute: ({ generation_latency: generationLatency, server_power: serverPower, server_gpu_count: serverGpuCount, gpu_required_count: gpuRequiredCount, batch_size: batchSize })=>{
        const perHour = div(vor(generationLatency), 3600);
        const gpuRatio = num(gpuRequiredCount) / num(serverGpuCount);
        return mul(mul(mul(perHour, num(serverPower)), gpuRatio), 1 / num(batchSize));
    }
});
dag.asset({
    name: "request_it_energy",
    deps: [
        "server_energy",
        "gpu_required_count",
        "gpu_energy"
    ],
    compute: ({ server_energy: serverEnergy, gpu_required_count: gpuRequiredCount, gpu_energy: gpuEnergy })=>add(vor(serverEnergy), mul(num(gpuRequiredCount), vor(gpuEnergy)))
});
dag.asset({
    name: "request_energy",
    deps: [
        "datacenter_pue",
        "request_it_energy"
    ],
    compute: ({ datacenter_pue: datacenterPue, request_it_energy: requestItEnergy })=>mul(vor(datacenterPue), vor(requestItEnergy))
});
dag.asset({
    name: "request_usage_gwp",
    deps: [
        "request_energy",
        "if_electricity_mix_gwp"
    ],
    compute: ({ request_energy: requestEnergy, if_electricity_mix_gwp: factor })=>mul(vor(requestEnergy), num(factor))
});
dag.asset({
    name: "request_usage_adpe",
    deps: [
        "request_energy",
        "if_electricity_mix_adpe"
    ],
    compute: ({ request_energy: requestEnergy, if_electricity_mix_adpe: factor })=>mul(vor(requestEnergy), num(factor))
});
dag.asset({
    name: "request_usage_pe",
    deps: [
        "request_energy",
        "if_electricity_mix_pe"
    ],
    compute: ({ request_energy: requestEnergy, if_electricity_mix_pe: factor })=>mul(vor(requestEnergy), num(factor))
});
dag.asset({
    name: "request_usage_wcf",
    deps: [
        "request_it_energy",
        "if_electricity_mix_wue",
        "datacenter_wue",
        "datacenter_pue"
    ],
    compute: ({ request_it_energy: requestItEnergy, if_electricity_mix_wue: electricityMixWue, datacenter_wue: datacenterWue, datacenter_pue: datacenterPue })=>mul(vor(requestItEnergy), add(vor(datacenterWue), mul(vor(datacenterPue), num(electricityMixWue))))
});
dag.asset({
    name: "server_gpu_embodied_gwp",
    deps: [
        "server_embodied_gwp",
        "server_gpu_count",
        "gpu_embodied_gwp",
        "gpu_required_count"
    ],
    compute: ({ server_embodied_gwp: serverEmbodiedGwp, server_gpu_count: serverGpuCount, gpu_embodied_gwp: gpuEmbodiedGwp, gpu_required_count: gpuRequiredCount })=>add(mul(num(gpuRequiredCount) / num(serverGpuCount), num(serverEmbodiedGwp)), mul(num(gpuRequiredCount), num(gpuEmbodiedGwp)))
});
dag.asset({
    name: "server_gpu_embodied_adpe",
    deps: [
        "server_embodied_adpe",
        "server_gpu_count",
        "gpu_embodied_adpe",
        "gpu_required_count"
    ],
    compute: ({ server_embodied_adpe: serverEmbodiedAdpe, server_gpu_count: serverGpuCount, gpu_embodied_adpe: gpuEmbodiedAdpe, gpu_required_count: gpuRequiredCount })=>add(mul(num(gpuRequiredCount) / num(serverGpuCount), num(serverEmbodiedAdpe)), mul(num(gpuRequiredCount), num(gpuEmbodiedAdpe)))
});
dag.asset({
    name: "server_gpu_embodied_pe",
    deps: [
        "server_embodied_pe",
        "server_gpu_count",
        "gpu_embodied_pe",
        "gpu_required_count"
    ],
    compute: ({ server_embodied_pe: serverEmbodiedPe, server_gpu_count: serverGpuCount, gpu_embodied_pe: gpuEmbodiedPe, gpu_required_count: gpuRequiredCount })=>add(mul(num(gpuRequiredCount) / num(serverGpuCount), num(serverEmbodiedPe)), mul(num(gpuRequiredCount), num(gpuEmbodiedPe)))
});
dag.asset({
    name: "request_embodied_gwp",
    deps: [
        "server_gpu_embodied_gwp",
        "server_lifetime",
        "generation_latency",
        "batch_size"
    ],
    compute: ({ server_gpu_embodied_gwp: serverGpuEmbodiedGwp, server_lifetime: serverLifetime, generation_latency: generationLatency, batch_size: batchSize })=>div(mul(vor(generationLatency), num(serverGpuEmbodiedGwp)), num(serverLifetime) * num(batchSize))
});
dag.asset({
    name: "request_embodied_adpe",
    deps: [
        "server_gpu_embodied_adpe",
        "server_lifetime",
        "generation_latency",
        "batch_size"
    ],
    compute: ({ server_gpu_embodied_adpe: serverGpuEmbodiedAdpe, server_lifetime: serverLifetime, generation_latency: generationLatency, batch_size: batchSize })=>div(mul(vor(generationLatency), num(serverGpuEmbodiedAdpe)), num(serverLifetime) * num(batchSize))
});
dag.asset({
    name: "request_embodied_pe",
    deps: [
        "server_gpu_embodied_pe",
        "server_lifetime",
        "generation_latency",
        "batch_size"
    ],
    compute: ({ server_gpu_embodied_pe: serverGpuEmbodiedPe, server_lifetime: serverLifetime, generation_latency: generationLatency, batch_size: batchSize })=>div(mul(vor(generationLatency), num(serverGpuEmbodiedPe)), num(serverLifetime) * num(batchSize))
});
function computeLlmImpactsDag(params) {
    const inputs = {
        model_active_parameter_count: params.modelActiveParameterCount,
        model_total_parameter_count: params.modelTotalParameterCount,
        model_quantization_bits: params.modelQuantizationBits ?? MODEL_QUANTIZATION_BITS,
        output_token_count: params.outputTokenCount,
        request_latency: params.requestLatency,
        tps: params.tps ?? null,
        ttft: params.ttft ?? null,
        if_electricity_mix_gwp: params.ifElectricityMixGwp,
        if_electricity_mix_adpe: params.ifElectricityMixAdpe,
        if_electricity_mix_pe: params.ifElectricityMixPe,
        if_electricity_mix_wue: params.ifElectricityMixWue,
        datacenter_wue: params.datacenterWue,
        datacenter_pue: params.datacenterPue,
        gpu_energy_alpha: params.gpuEnergyAlpha ?? GPU_ENERGY_ALPHA,
        gpu_energy_beta: params.gpuEnergyBeta ?? GPU_ENERGY_BETA,
        gpu_energy_gamma: params.gpuEnergyGamma ?? GPU_ENERGY_GAMMA,
        latency_alpha: params.latencyAlpha ?? LATENCY_ALPHA,
        latency_beta: params.latencyBeta ?? LATENCY_BETA,
        latency_gamma: params.latencyGamma ?? LATENCY_GAMMA,
        gpu_memory: params.gpuMemory ?? GPU_MEMORY,
        gpu_embodied_gwp: params.gpuEmbodiedGwp ?? GPU_EMBODIED_IMPACT_GWP,
        gpu_embodied_adpe: params.gpuEmbodiedAdpe ?? GPU_EMBODIED_IMPACT_ADPE,
        gpu_embodied_pe: params.gpuEmbodiedPe ?? GPU_EMBODIED_IMPACT_PE,
        server_gpu_count: params.serverGpuCount ?? SERVER_GPUS,
        server_power: params.serverPower ?? SERVER_POWER,
        server_embodied_gwp: params.serverEmbodiedGwp ?? SERVER_EMBODIED_IMPACT_GWP,
        server_embodied_adpe: params.serverEmbodiedAdpe ?? SERVER_EMBODIED_IMPACT_ADPE,
        server_embodied_pe: params.serverEmbodiedPe ?? SERVER_EMBODIED_IMPACT_PE,
        server_lifetime: params.serverLifetime ?? HARDWARE_LIFESPAN,
        batch_size: params.batchSize ?? BATCH_SIZE,
        ...params.assets
    };
    return dag.execute(inputs);
}
const RANGE_FIELDS = [
    "request_energy",
    "request_usage_gwp",
    "request_usage_adpe",
    "request_usage_pe",
    "request_usage_wcf",
    "request_embodied_gwp",
    "request_embodied_adpe",
    "request_embodied_pe"
];
function computeLlmImpacts(params) {
    const requestLatency = params.requestLatency ?? Number.POSITIVE_INFINITY;
    const activeParameterCount = params.modelActiveParameterCount;
    const totalParameterCount = params.modelTotalParameterCount;
    let activeParams = [
        activeParameterCount
    ];
    let totalParams = [
        totalParameterCount
    ];
    if (isRangeValue(activeParameterCount) || isRangeValue(totalParameterCount)) {
        activeParams = isRangeValue(activeParameterCount) ? [
            activeParameterCount.min,
            activeParameterCount.max
        ] : [
            activeParameterCount,
            activeParameterCount
        ];
        totalParams = isRangeValue(totalParameterCount) ? [
            totalParameterCount.min,
            totalParameterCount.max
        ] : [
            totalParameterCount,
            totalParameterCount
        ];
    }
    const results = new Map();
    for(let index = 0; index < activeParams.length; index += 1){
        const pass = computeLlmImpactsDag({
            ...params,
            modelActiveParameterCount: activeParams[index],
            modelTotalParameterCount: totalParams[index],
            requestLatency,
            tps: params.tps ?? null,
            ttft: params.ttft ?? null
        });
        for (const field of RANGE_FIELDS){
            const value = pass[field];
            if (value === undefined) {
                throw new ModelingError(`DAG did not produce \`${field}\``);
            }
            const existing = results.get(field);
            if (existing === undefined) {
                results.set(field, value);
            } else {
                results.set(field, new RangeValue(lowerBound(existing), upperBound(value)));
            }
        }
    }
    const at = (field)=>{
        const value = results.get(field);
        if (value === undefined) {
            throw new ModelingError(`Missing DAG result: \`${field}\``);
        }
        return value;
    };
    const energy = new Energy(at("request_energy"));
    const usageGwp = new GWP(at("request_usage_gwp"));
    const usageAdpe = new ADPe(at("request_usage_adpe"));
    const usagePe = new PE(at("request_usage_pe"));
    const usageWcf = new WCF(at("request_usage_wcf"));
    const embodiedGwp = new GWP(at("request_embodied_gwp"));
    const embodiedAdpe = new ADPe(at("request_embodied_adpe"));
    const embodiedPe = new PE(at("request_embodied_pe"));
    return new Impacts({
        energy,
        gwp: usageGwp.add(embodiedGwp),
        adpe: usageAdpe.add(embodiedAdpe),
        pe: usagePe.add(embodiedPe),
        wcf: usageWcf,
        usage: new Usage({
            energy,
            gwp: usageGwp,
            adpe: usageAdpe,
            pe: usagePe,
            wcf: usageWcf
        }),
        embodied: new Embodied({
            gwp: embodiedGwp,
            adpe: embodiedAdpe,
            pe: embodiedPe
        })
    });
}

Object.assign(exports, {MODEL_QUANTIZATION_BITS, GPU_ENERGY_ALPHA, GPU_ENERGY_BETA, GPU_ENERGY_GAMMA, LATENCY_ALPHA, LATENCY_BETA, LATENCY_GAMMA, GPU_MEMORY, GPU_EMBODIED_IMPACT_GWP, GPU_EMBODIED_IMPACT_ADPE, GPU_EMBODIED_IMPACT_PE, SERVER_GPUS, SERVER_POWER, SERVER_EMBODIED_IMPACT_GWP, SERVER_EMBODIED_IMPACT_ADPE, SERVER_EMBODIED_IMPACT_PE, HARDWARE_LIFESPAN, BATCH_SIZE, computeLlmImpactsDag, computeLlmImpacts});

},
"impacts/modeling.js": function(module, exports, require) {
"use strict";
const {ModelingError} = require("exceptions.js");
const {add, eq, gte, lte} = require("utils/arithmetic.js");
const {isRangeValue} = require("utils/range_value.js");
function dumpValue(value) {
    return isRangeValue(value) ? value.toJSON() : value;
}
class BaseImpact {
    type;
    name;
    unit;
    value;
    constructor(type, name, unit, value){
        this.type = type;
        this.name = name;
        this.unit = unit;
        this.value = value;
    }
    static assertComparable(self, other, verb) {
        if (!(other instanceof BaseImpact)) {
            throw new ModelingError(`Error occurred, cannot ${verb} an Impact with ${typeof other}.`);
        }
        if (self.type !== other.type) {
            throw new ModelingError(`Error occurred, cannot ${verb} a ${self.type} Impact with ${other.type} Impact.`);
        }
    }
    add(other) {
        BaseImpact.assertComparable(this, other, "add");
        return this.recreate(add(this.value, other.value));
    }
    equals(other) {
        BaseImpact.assertComparable(this, other, "compare");
        return eq(this.value, other.value);
    }
    lte(other) {
        BaseImpact.assertComparable(this, other, "compare");
        return lte(this.value, other.value);
    }
    gte(other) {
        BaseImpact.assertComparable(this, other, "compare");
        return gte(this.value, other.value);
    }
    lt(other) {
        BaseImpact.assertComparable(this, other, "compare");
        return lte(this.value, other.value) && !eq(this.value, other.value);
    }
    gt(other) {
        BaseImpact.assertComparable(this, other, "compare");
        return !lte(this.value, other.value);
    }
    toJSON() {
        return {
            type: this.type,
            name: this.name,
            value: dumpValue(this.value),
            unit: this.unit
        };
    }
}
class Energy extends BaseImpact {
    constructor(value){
        super("energy", "Energy", "kWh", value);
    }
    recreate(value) {
        return new Energy(value);
    }
}
class GWP extends BaseImpact {
    constructor(value){
        super("GWP", "Global Warming Potential", "kgCO2eq", value);
    }
    recreate(value) {
        return new GWP(value);
    }
}
class ADPe extends BaseImpact {
    constructor(value){
        super("ADPe", "Abiotic Depletion Potential (elements)", "kgSbeq", value);
    }
    recreate(value) {
        return new ADPe(value);
    }
}
class PE extends BaseImpact {
    constructor(value){
        super("PE", "Primary Energy", "MJ", value);
    }
    recreate(value) {
        return new PE(value);
    }
}
class WCF extends BaseImpact {
    constructor(value){
        super("WCF", "Water Consumption Footprint", "L", value);
    }
    recreate(value) {
        return new WCF(value);
    }
}
class Usage {
    type = "usage";
    name = "Usage";
    energy;
    gwp;
    adpe;
    pe;
    wcf;
    constructor(fields){
        this.energy = fields.energy;
        this.gwp = fields.gwp;
        this.adpe = fields.adpe;
        this.pe = fields.pe;
        this.wcf = fields.wcf;
    }
    toJSON() {
        return {
            type: this.type,
            name: this.name,
            energy: this.energy,
            gwp: this.gwp,
            adpe: this.adpe,
            pe: this.pe,
            wcf: this.wcf
        };
    }
}
class Embodied {
    type = "embodied";
    name = "Embodied";
    gwp;
    adpe;
    pe;
    constructor(fields){
        this.gwp = fields.gwp;
        this.adpe = fields.adpe;
        this.pe = fields.pe;
    }
    toJSON() {
        return {
            type: this.type,
            name: this.name,
            gwp: this.gwp,
            adpe: this.adpe,
            pe: this.pe
        };
    }
}
class Impacts {
    energy;
    gwp;
    adpe;
    pe;
    wcf;
    usage;
    embodied;
    constructor(fields){
        this.energy = fields.energy;
        this.gwp = fields.gwp;
        this.adpe = fields.adpe;
        this.pe = fields.pe;
        this.wcf = fields.wcf;
        this.usage = fields.usage;
        this.embodied = fields.embodied;
    }
    toJSON() {
        return {
            energy: this.energy,
            gwp: this.gwp,
            adpe: this.adpe,
            pe: this.pe,
            wcf: this.wcf,
            usage: this.usage,
            embodied: this.embodied
        };
    }
}

Object.assign(exports, {BaseImpact, Energy, GWP, ADPe, PE, WCF, Usage, Embodied, Impacts});

},
"index.js": function(module, exports, require) {
"use strict";
exports.computeLlmImpacts = require("impacts/llm.js").computeLlmImpacts;
exports.computeLlmImpactsDag = require("impacts/llm.js").computeLlmImpactsDag;
exports.MODEL_QUANTIZATION_BITS = require("impacts/llm.js").MODEL_QUANTIZATION_BITS;
exports.GPU_ENERGY_ALPHA = require("impacts/llm.js").GPU_ENERGY_ALPHA;
exports.GPU_ENERGY_BETA = require("impacts/llm.js").GPU_ENERGY_BETA;
exports.GPU_ENERGY_GAMMA = require("impacts/llm.js").GPU_ENERGY_GAMMA;
exports.LATENCY_ALPHA = require("impacts/llm.js").LATENCY_ALPHA;
exports.LATENCY_BETA = require("impacts/llm.js").LATENCY_BETA;
exports.LATENCY_GAMMA = require("impacts/llm.js").LATENCY_GAMMA;
exports.GPU_MEMORY = require("impacts/llm.js").GPU_MEMORY;
exports.GPU_EMBODIED_IMPACT_GWP = require("impacts/llm.js").GPU_EMBODIED_IMPACT_GWP;
exports.GPU_EMBODIED_IMPACT_ADPE = require("impacts/llm.js").GPU_EMBODIED_IMPACT_ADPE;
exports.GPU_EMBODIED_IMPACT_PE = require("impacts/llm.js").GPU_EMBODIED_IMPACT_PE;
exports.SERVER_GPUS = require("impacts/llm.js").SERVER_GPUS;
exports.SERVER_POWER = require("impacts/llm.js").SERVER_POWER;
exports.SERVER_EMBODIED_IMPACT_GWP = require("impacts/llm.js").SERVER_EMBODIED_IMPACT_GWP;
exports.SERVER_EMBODIED_IMPACT_ADPE = require("impacts/llm.js").SERVER_EMBODIED_IMPACT_ADPE;
exports.SERVER_EMBODIED_IMPACT_PE = require("impacts/llm.js").SERVER_EMBODIED_IMPACT_PE;
exports.HARDWARE_LIFESPAN = require("impacts/llm.js").HARDWARE_LIFESPAN;
exports.BATCH_SIZE = require("impacts/llm.js").BATCH_SIZE;
exports.ADPe = require("impacts/modeling.js").ADPe;
exports.BaseImpact = require("impacts/modeling.js").BaseImpact;
exports.Embodied = require("impacts/modeling.js").Embodied;
exports.Energy = require("impacts/modeling.js").Energy;
exports.GWP = require("impacts/modeling.js").GWP;
exports.Impacts = require("impacts/modeling.js").Impacts;
exports.PE = require("impacts/modeling.js").PE;
exports.Usage = require("impacts/modeling.js").Usage;
exports.WCF = require("impacts/modeling.js").WCF;
exports.DAG = require("impacts/dag.js").DAG;
exports.ARCHITECTURE_TYPES = require("model_repository.js").ARCHITECTURE_TYPES;
exports.isParametersMoE = require("model_repository.js").isParametersMoE;
exports.Model = require("model_repository.js").Model;
exports.ModelRepository = require("model_repository.js").ModelRepository;
exports.models = require("model_repository.js").models;
exports.PROVIDERS = require("model_repository.js").PROVIDERS;
exports.ElectricityMix = require("electricity_mix_repository.js").ElectricityMix;
exports.ElectricityMixRepository = require("electricity_mix_repository.js").ElectricityMixRepository;
exports.electricityMixes = require("electricity_mix_repository.js").electricityMixes;
exports.add = require("utils/arithmetic.js").add;
exports.div = require("utils/arithmetic.js").div;
exports.eq = require("utils/arithmetic.js").eq;
exports.gt = require("utils/arithmetic.js").gt;
exports.gte = require("utils/arithmetic.js").gte;
exports.lowerBound = require("utils/arithmetic.js").lowerBound;
exports.lt = require("utils/arithmetic.js").lt;
exports.lte = require("utils/arithmetic.js").lte;
exports.mul = require("utils/arithmetic.js").mul;
exports.upperBound = require("utils/arithmetic.js").upperBound;
exports.isRangeValue = require("utils/range_value.js").isRangeValue;
exports.RangeValue = require("utils/range_value.js").RangeValue;
exports.ElectricityMixADPeDefaultWarning = require("status_messages.js").ElectricityMixADPeDefaultWarning;
exports.ElectricityMixPEDefaultWarning = require("status_messages.js").ElectricityMixPEDefaultWarning;
exports.ElectricityMixWUEDefaultWarning = require("status_messages.js").ElectricityMixWUEDefaultWarning;
exports.ErrorMessage = require("status_messages.js").ErrorMessage;
exports.errorFromCode = require("status_messages.js").errorFromCode;
exports.ModelArchMultimodalWarning = require("status_messages.js").ModelArchMultimodalWarning;
exports.ModelArchNotReleasedWarning = require("status_messages.js").ModelArchNotReleasedWarning;
exports.ModelNotRegisteredError = require("status_messages.js").ModelNotRegisteredError;
exports.STATUS_DOCS_URL = require("status_messages.js").STATUS_DOCS_URL;
exports.StatusMessage = require("status_messages.js").StatusMessage;
exports.statusDocUrl = require("status_messages.js").statusDocUrl;
exports.WarningMessage = require("status_messages.js").WarningMessage;
exports.warningFromCode = require("status_messages.js").warningFromCode;
exports.ZoneNotRegisteredError = require("status_messages.js").ZoneNotRegisteredError;
exports.EcoLogitsError = require("exceptions.js").EcoLogitsError;
exports.EcoLogitsValueError = require("exceptions.js").EcoLogitsValueError;
exports.ModelingError = require("exceptions.js").ModelingError;
exports.TracerInitializationError = require("exceptions.js").TracerInitializationError;
exports.EcoLogitsLogger = require("log.js").EcoLogitsLogger;
exports.logger = require("log.js").logger;
exports.ImpactsOutput = require("tracers/utils.js").ImpactsOutput;
exports.llmImpacts = require("tracers/utils.js").llmImpacts;
exports.PROVIDER_CONFIG_MAP = require("tracers/utils.js").PROVIDER_CONFIG_MAP;
exports.ECOLOGITS_GIT_SHA = require("data/source.generated.js").ECOLOGITS_GIT_SHA;
exports.ECOLOGITS_SYNCED_AT = require("data/source.generated.js").ECOLOGITS_SYNCED_AT;
exports.ECOLOGITS_VERSION = require("data/source.generated.js").ECOLOGITS_VERSION;

},
"log.js": function(module, exports, require) {
"use strict";
const defaultSink = (level, message)=>{
    if (level === "error") {
        console.error(message);
    } else if (level === "warning") {
        console.warn(message);
    }
};
class EcoLogitsLogger {
    name;
    onceMessages = new Set();
    sink;
    constructor(name, sink = defaultSink){
        this.name = name;
        this.sink = sink;
    }
    setSink(sink) {
        this.sink = sink ?? defaultSink;
    }
    logOnce(level, message) {
        if (this.onceMessages.has(message)) {
            return;
        }
        this.onceMessages.add(message);
        this.sink(level, message);
    }
    debug(message) {
        this.sink("debug", message);
    }
    info(message) {
        this.sink("info", message);
    }
    warning(message) {
        this.sink("warning", message);
    }
    error(message) {
        this.sink("error", message);
    }
    debugOnce(message) {
        this.logOnce("debug", message);
    }
    infoOnce(message) {
        this.logOnce("info", message);
    }
    warningOnce(message) {
        this.logOnce("warning", message);
    }
    errorOnce(message) {
        this.logOnce("error", message);
    }
    resetOnceMessages() {
        this.onceMessages.clear();
    }
}
const logger = new EcoLogitsLogger("ecologits");

Object.assign(exports, {EcoLogitsLogger, logger});

},
"model_repository.js": function(module, exports, require) {
"use strict";
const {MODEL_ALIASES, MODELS} = require("data/models.generated.js");
const {EcoLogitsValueError} = require("exceptions.js");
const {warningFromCode} = require("status_messages.js");
const {RangeValue} = require("utils/range_value.js");
const PROVIDERS = [
    "anthropic",
    "mistralai",
    "openai",
    "huggingface_hub",
    "cohere",
    "google_genai"
];
const ARCHITECTURE_TYPES = [
    "dense",
    "moe"
];
function hasTotalAndActive(value) {
    return typeof value === "object" && value !== null && "total" in value && "active" in value;
}
function isParametersMoE(value) {
    return hasTotalAndActive(value);
}
function toProvider(value) {
    if (PROVIDERS.includes(value)) {
        return value;
    }
    throw new EcoLogitsValueError(`Invalid provider: ${value}`);
}
function toArchitectureType(value) {
    if (ARCHITECTURE_TYPES.includes(value)) {
        return value;
    }
    throw new EcoLogitsValueError(`Invalid architecture type: ${value}`);
}
function toValueOrRange(value) {
    return typeof value === "number" ? value : new RangeValue(value.min, value.max);
}
function toParameters(value) {
    if (hasTotalAndActive(value)) {
        return {
            total: toValueOrRange(value.total),
            active: toValueOrRange(value.active)
        };
    }
    return toValueOrRange(value);
}
function toArchitecture(data) {
    return {
        type: toArchitectureType(data.type),
        parameters: toParameters(data.parameters)
    };
}
function toDeployment(data) {
    if (data === null) {
        return null;
    }
    return {
        tps: data.tps ?? null,
        ttft: data.ttft ?? null
    };
}
class Model {
    provider;
    name;
    architecture;
    warnings;
    sources;
    deployment;
    constructor(fields){
        this.provider = fields.provider;
        this.name = fields.name;
        this.architecture = fields.architecture;
        this.warnings = fields.warnings ?? [];
        this.sources = fields.sources ?? [];
        this.deployment = fields.deployment ?? null;
    }
    get hasWarnings() {
        return this.warnings.length > 0;
    }
    static fromJSON(data) {
        const warnings = data.warnings === null || data.warnings === undefined ? [] : data.warnings.map((code)=>warningFromCode(code));
        return new Model({
            provider: toProvider(data.provider),
            name: data.name,
            architecture: toArchitecture(data.architecture),
            warnings,
            sources: data.sources ?? [],
            deployment: toDeployment(data.deployment ?? null)
        });
    }
    withName(name) {
        return new Model({
            provider: this.provider,
            name,
            architecture: this.architecture,
            warnings: this.warnings,
            sources: this.sources,
            deployment: this.deployment
        });
    }
}
function modelKey(provider, name) {
    return `${provider}\0${name}`;
}
class ModelRepository {
    byKey = new Map();
    constructor(models, aliases){
        for (const model of models ?? []){
            this.insert(model.provider, model.name, model);
        }
        for (const alias of aliases ?? []){
            const provider = toProvider(alias.provider);
            const source = this.byKey.get(modelKey(provider, alias.alias));
            if (source === undefined) {
                throw new EcoLogitsValueError(`model alias not found: (${provider}, ${alias.alias})`);
            }
            this.byKey.set(modelKey(provider, alias.name), source.withName(alias.name));
        }
    }
    insert(provider, name, model) {
        const key = modelKey(provider, name);
        if (this.byKey.has(key)) {
            throw new EcoLogitsValueError(`duplicated models with: (${provider}, ${name})`);
        }
        this.byKey.set(key, model);
    }
    addModel(data) {
        const model = data instanceof Model ? data : Model.fromJSON(data);
        this.insert(model.provider, model.name, model);
    }
    findModel(provider, modelName) {
        return this.byKey.get(modelKey(provider, modelName));
    }
    listModels() {
        return [
            ...this.byKey.values()
        ];
    }
    static fromData(data) {
        const modelList = (data.models ?? []).map((model)=>Model.fromJSON(model));
        if (modelList.length === 0) {
            throw new EcoLogitsValueError("Cannot initialize on an empty model repository.");
        }
        return new ModelRepository(modelList, data.aliases ?? []);
    }
    static fromGenerated() {
        return ModelRepository.fromData({
            models: [
                ...MODELS
            ],
            aliases: [
                ...MODEL_ALIASES
            ]
        });
    }
}
const models = ModelRepository.fromGenerated();

Object.assign(exports, {PROVIDERS, ARCHITECTURE_TYPES, isParametersMoE, Model, ModelRepository, models});

},
"status_messages.js": function(module, exports, require) {
"use strict";
const {EcoLogitsValueError} = require("exceptions.js");
const STATUS_DOCS_URL = "https://ecologits.ai/tutorial/warnings_and_errors/#{code}";
function statusDocUrl(code) {
    return STATUS_DOCS_URL.replace("{code}", code);
}
class StatusMessage {
    message;
    constructor(message){
        this.message = message;
    }
    toString() {
        return `${this.message} For further information visit ${statusDocUrl(this.code)}`;
    }
    toJSON() {
        return {
            code: this.code,
            message: this.message
        };
    }
}
class WarningMessage extends StatusMessage {
}
class ErrorMessage extends StatusMessage {
}
class ModelArchNotReleasedWarning extends WarningMessage {
    code = "model-arch-not-released";
    constructor(message = "The model architecture has not been released, expect lower precision."){
        super(message);
    }
}
class ModelArchMultimodalWarning extends WarningMessage {
    code = "model-arch-multimodal";
    constructor(message = "The model architecture is multimodal, expect lower precision."){
        super(message);
    }
}
class ElectricityMixADPeDefaultWarning extends WarningMessage {
    code = "electricity-mix-adpe-world";
    constructor(message = "The electricity mix ADPe factor is using the world default value, expect lower precision."){
        super(message);
    }
}
class ElectricityMixPEDefaultWarning extends WarningMessage {
    code = "electricity-mix-pe-world";
    constructor(message = "The electricity mix PE factor is using the world default value, expect lower precision."){
        super(message);
    }
}
class ElectricityMixWUEDefaultWarning extends WarningMessage {
    code = "electricity-mix-wue-world";
    constructor(message = "The electricity mix WUE factor is using the world default value, expect lower precision."){
        super(message);
    }
}
class ModelNotRegisteredError extends ErrorMessage {
    code = "model-not-registered";
    constructor(message = "The model is not registered in the model repository."){
        super(message);
    }
}
class ZoneNotRegisteredError extends ErrorMessage {
    code = "zone-not-registered";
    constructor(message = "The zone is not registered."){
        super(message);
    }
}
const WARNING_CODES = {
    "model-arch-not-released": ModelArchNotReleasedWarning,
    "model-arch-multimodal": ModelArchMultimodalWarning,
    "electricity-mix-adpe-world": ElectricityMixADPeDefaultWarning,
    "electricity-mix-pe-world": ElectricityMixPEDefaultWarning,
    "electricity-mix-wue-world": ElectricityMixWUEDefaultWarning
};
const ERROR_CODES = {
    "model-not-registered": ModelNotRegisteredError,
    "zone-not-registered": ZoneNotRegisteredError
};
function warningFromCode(code) {
    const WarningCtor = WARNING_CODES[code];
    if (WarningCtor === undefined) {
        throw new EcoLogitsValueError(`Warning code \`${code}\` does not exist.`);
    }
    return new WarningCtor();
}
function errorFromCode(code) {
    const ErrorCtor = ERROR_CODES[code];
    if (ErrorCtor === undefined) {
        throw new EcoLogitsValueError(`Error code \`${code}\` does not exist.`);
    }
    return new ErrorCtor();
}

Object.assign(exports, {STATUS_DOCS_URL, statusDocUrl, StatusMessage, WarningMessage, ErrorMessage, ModelArchNotReleasedWarning, ModelArchMultimodalWarning, ElectricityMixADPeDefaultWarning, ElectricityMixPEDefaultWarning, ElectricityMixWUEDefaultWarning, ModelNotRegisteredError, ZoneNotRegisteredError, warningFromCode, errorFromCode});

},
"tracers/utils.js": function(module, exports, require) {
"use strict";
const {electricityMixes} = require("electricity_mix_repository.js");
const {computeLlmImpacts} = require("impacts/llm.js");
const {logger} = require("log.js");
const {isParametersMoE, models} = require("model_repository.js");
const {ModelNotRegisteredError, ZoneNotRegisteredError} = require("status_messages.js");
const {RangeValue} = require("utils/range_value.js");
class ImpactsOutput {
    energy;
    gwp;
    adpe;
    pe;
    wcf;
    usage;
    embodied;
    warnings;
    errors;
    constructor(fields = {}){
        this.energy = fields.energy ?? null;
        this.gwp = fields.gwp ?? null;
        this.adpe = fields.adpe ?? null;
        this.pe = fields.pe ?? null;
        this.wcf = fields.wcf ?? null;
        this.usage = fields.usage ?? null;
        this.embodied = fields.embodied ?? null;
        this.warnings = fields.warnings ?? null;
        this.errors = fields.errors ?? null;
    }
    get hasWarnings() {
        return this.warnings !== null && this.warnings.length > 0;
    }
    get hasErrors() {
        return this.errors !== null && this.errors.length > 0;
    }
    addWarning(warning) {
        if (this.warnings === null) {
            this.warnings = [];
        }
        if (this.warnings.some((existing)=>existing.code === warning.code)) {
            return;
        }
        this.warnings.push(warning);
    }
    addErrors(error) {
        if (this.errors === null) {
            this.errors = [];
        }
        this.errors.push(error);
    }
    static fromImpacts(impacts) {
        return new ImpactsOutput({
            energy: impacts.energy,
            gwp: impacts.gwp,
            adpe: impacts.adpe,
            pe: impacts.pe,
            wcf: impacts.wcf,
            usage: impacts.usage,
            embodied: impacts.embodied
        });
    }
    static fromError(error) {
        return new ImpactsOutput({
            errors: [
                error
            ]
        });
    }
    toJSON() {
        return {
            energy: this.energy,
            gwp: this.gwp,
            adpe: this.adpe,
            pe: this.pe,
            wcf: this.wcf,
            usage: this.usage,
            embodied: this.embodied,
            warnings: this.warnings,
            errors: this.errors
        };
    }
}
const PROVIDER_CONFIG_MAP = {
    anthropic: {
        datacenterLocation: "USA",
        datacenterPue: new RangeValue(1.09, 1.14),
        datacenterWue: new RangeValue(0.13, 0.999)
    },
    cohere: {
        datacenterLocation: "USA",
        datacenterPue: 1.09,
        datacenterWue: 0.999
    },
    google_genai: {
        datacenterLocation: "USA",
        datacenterPue: 1.09,
        datacenterWue: 0.999
    },
    huggingface_hub: {
        datacenterLocation: "USA",
        datacenterPue: new RangeValue(1.09, 1.14),
        datacenterWue: new RangeValue(0.13, 0.99)
    },
    mistralai: {
        datacenterLocation: "SWE",
        datacenterPue: 1.16,
        datacenterWue: 0.09
    },
    openai: {
        datacenterLocation: "USA",
        datacenterPue: 1.2,
        datacenterWue: 0.569
    }
};
function llmImpacts(params) {
    const model = models.findModel(params.provider, params.modelName);
    if (model === undefined) {
        const error = new ModelNotRegisteredError(`Could not find model \`${params.modelName}\` for ${params.provider} provider.`);
        logger.warningOnce(error.toString());
        return ImpactsOutput.fromError(error);
    }
    const parameters = model.architecture.parameters;
    const activeParameterCount = isParametersMoE(parameters) ? parameters.active : parameters;
    const totalParameterCount = isParametersMoE(parameters) ? parameters.total : parameters;
    const config = PROVIDER_CONFIG_MAP[model.provider];
    const zone = params.electricityMixZone ?? config.datacenterLocation ?? "WOR";
    const electricityMix = electricityMixes.findElectricityMix(zone);
    if (electricityMix === undefined) {
        const error = new ZoneNotRegisteredError(`Could not find electricity mix for \`${zone}\` zone.`);
        logger.warningOnce(error.toString());
        return ImpactsOutput.fromError(error);
    }
    const impacts = ImpactsOutput.fromImpacts(computeLlmImpacts({
        modelActiveParameterCount: activeParameterCount,
        modelTotalParameterCount: totalParameterCount,
        outputTokenCount: params.outputTokenCount,
        requestLatency: params.requestLatency,
        ifElectricityMixAdpe: electricityMix.adpe,
        ifElectricityMixPe: electricityMix.pe,
        ifElectricityMixGwp: electricityMix.gwp,
        ifElectricityMixWue: electricityMix.wue,
        datacenterPue: config.datacenterPue,
        datacenterWue: config.datacenterWue,
        tps: model.deployment?.tps ?? null,
        ttft: model.deployment?.ttft ?? null
    }));
    for (const warning of model.warnings){
        logger.warningOnce(warning.toString());
        impacts.addWarning(warning);
    }
    for (const warning of electricityMix.warnings){
        logger.warningOnce(warning.toString());
        impacts.addWarning(warning);
    }
    return impacts;
}

Object.assign(exports, {ImpactsOutput, PROVIDER_CONFIG_MAP, llmImpacts});

},
"utils/arithmetic.js": function(module, exports, require) {
"use strict";
const {EcoLogitsValueError} = require("exceptions.js");
const {isRangeValue, RangeValue} = require("utils/range_value.js");
function add(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? new RangeValue(a.min + b.min, a.max + b.max) : new RangeValue(a.min + b, a.max + b);
    }
    return isRangeValue(b) ? new RangeValue(a + b.min, a + b.max) : a + b;
}
function mul(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? new RangeValue(a.min * b.min, a.max * b.max) : new RangeValue(a.min * b, a.max * b);
    }
    return isRangeValue(b) ? new RangeValue(a * b.min, a * b.max) : a * b;
}
function div(a, b) {
    if (isRangeValue(a)) {
        if (isRangeValue(b)) {
            throw new EcoLogitsValueError("RangeValue cannot be used as a divisor");
        }
        return new RangeValue(quotient(a.min, b), quotient(a.max, b));
    }
    if (isRangeValue(b)) {
        return new RangeValue(quotient(b.min, a), quotient(b.max, a));
    }
    return quotient(a, b);
}
function quotient(dividend, divisor) {
    if (divisor === 0) {
        throw new RangeError("division by zero");
    }
    return dividend / divisor;
}
function eq(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? a.min === b.min && a.max === b.max : a.min === b && a.max === b;
    }
    return isRangeValue(b) ? b.min === a && b.max === a : a === b;
}
function lte(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? a.max <= b.max : a.max <= b;
    }
    return isRangeValue(b) ? b.min >= a : a <= b;
}
function lt(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? a.max < b.min : a.max < b;
    }
    return isRangeValue(b) ? b.min > a : a < b;
}
function gte(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? a.min >= b.min : a.min >= b;
    }
    return isRangeValue(b) ? b.max <= a : a >= b;
}
function gt(a, b) {
    if (isRangeValue(a)) {
        return isRangeValue(b) ? a.min > b.max : a.min > b;
    }
    return isRangeValue(b) ? b.max < a : a > b;
}
function lowerBound(value) {
    return isRangeValue(value) ? value.min : value;
}
function upperBound(value) {
    return isRangeValue(value) ? value.max : value;
}

Object.assign(exports, {add, mul, div, eq, lte, lt, gte, gt, lowerBound, upperBound});

},
"utils/range_value.js": function(module, exports, require) {
"use strict";
const {EcoLogitsValueError} = require("exceptions.js");
function pythonFloatRepr(value) {
    if (Number.isNaN(value)) {
        return "nan";
    }
    if (value === Number.POSITIVE_INFINITY || value === Number.NEGATIVE_INFINITY) {
        return value > 0 ? "inf" : "-inf";
    }
    if (value === 0) {
        return Object.is(value, -0) ? "-0.0" : "0.0";
    }
    const sign = value < 0 ? "-" : "";
    const [mantissa, exponentText] = Math.abs(value).toExponential().split("e");
    const digits = mantissa.replace(".", "");
    const pointPosition = Number(exponentText) + 1;
    if (pointPosition <= -4 || pointPosition > 16) {
        const fraction = digits.length > 1 ? `.${digits.slice(1)}` : "";
        const exponentSign = pointPosition - 1 < 0 ? "-" : "+";
        const exponentMagnitude = Math.abs(pointPosition - 1).toString().padStart(2, "0");
        return `${sign}${digits[0]}${fraction}e${exponentSign}${exponentMagnitude}`;
    }
    let body;
    if (pointPosition <= 0) {
        body = `0.${"0".repeat(-pointPosition)}${digits}`;
    } else if (pointPosition >= digits.length) {
        body = `${digits}${"0".repeat(pointPosition - digits.length)}.0`;
    } else {
        body = `${digits.slice(0, pointPosition)}.${digits.slice(pointPosition)}`;
    }
    return `${sign}${body}`;
}
class RangeValue {
    min;
    max;
    constructor(min, max){
        if (min > max) {
            throw new EcoLogitsValueError("min value must be lower than max value");
        }
        this.min = min;
        this.max = max;
    }
    get mean() {
        return (this.min + this.max) / 2;
    }
    toString() {
        return `${pythonFloatRepr(this.mean)} [${pythonFloatRepr(this.min)} - ${pythonFloatRepr(this.max)}]`;
    }
    toJSON() {
        return {
            min: this.min,
            max: this.max
        };
    }
}
function isRangeValue(value) {
    return value instanceof RangeValue;
}

Object.assign(exports, {RangeValue, isRangeValue});

}
};
const cache = Object.create(null);
function load(id) { if(cache[id]) return cache[id].exports; if(!modules[id]) throw new Error("Modulo non incluso: "+id); const module={exports:{}};cache[id]=module; modules[id](module,module.exports,load);return module.exports; }
const api=load("index.js");const PF=(root.PromptFit=root.PromptFit||{});PF.ecologits=api;PF.ecologitsBuild=Object.freeze({"package":"@ecologits/ecologits.js","version":"3.0.0","archiveSha256":"32c8b7f18101e4e74914b87ffff141a3588864e1e93b55e40f3802fc8fe414df","reference":{"implementation":"ecologits","version":"0.11.2","commit":"c739e8d61f6a12a85864adb698ab85623fe70f3c","pythonVersion":"3.10.11"},"buildNode":"24.22.3"});if(typeof module!=="undefined" && module.exports) module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
