export const workflow = {
  "id": "bb11a8aa-5ae8-4eff-b13f-fb3ede129327",
  "revision": 0,
  "last_node_id": 50,
  "last_link_id": 133,
  "nodes": [{
    "id": 34,
    "type": "PrimitiveNode",
    "pos": [-325.3179931640625,
      366.4985046386719],
    "size": [210,
      82],
    "flags": {},
    "order": 0,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "INT",
      "type": "INT",
      "widget": { "name": "width" },
      "slot_index": 0,
      "links": [112,
        115]
    }],
    "title": "width",
    "properties": { "Run widget replace on values": false },
    "widgets_values": [1024,
      "fixed"],
    "color": "#323",
    "bgcolor": "#535"
  },
  {
    "id": 35,
    "type": "PrimitiveNode",
    "pos": [-316.89178466796875,
      506.553955078125],
    "size": [210,
      86.4900131225586],
    "flags": {},
    "order": 1,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "INT",
      "type": "INT",
      "widget": { "name": "height" },
      "slot_index": 0,
      "links": [113,
        114]
    }],
    "title": "height",
    "properties": { "Run widget replace on values": false },
    "widgets_values": [1024,
      "fixed"],
    "color": "#323",
    "bgcolor": "#535"
  },
  {
    "id": 6,
    "type": "BizyAir_CLIPTextEncode",
    "pos": [-317.7535095214844, 7.950904369354248],
    "size": [700.6689453125, 162.9169464111328],
    "flags": {},
    "order": 10,
    "mode": 0,
    "inputs": [{
      "name": "clip",
      "type": "BIZYAIR_CLIP",
      "link": 127
    }],
    "outputs": [{
      "name": "CONDITIONING",
      "type": "BIZYAIR_CONDITIONING",
      "slot_index": 0,
      "links": [41]
    }],
    "title": "CLIP Text Encode (Positive Prompt)",
    "properties": {
      "Node name for S&R": "☁️BizyAir CLIPTextEncode",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": ["GHIBSKY style, a cyberpunk cat holding a neon sign that says \"SVDQuant is lite and fast!\""],
    "color": "#232",
    "bgcolor": "#353"
  },
  {
    "id": 26,
    "type": "BizyAir_FluxGuidance",
    "pos": [-312.1991271972656,
      207.0730438232422],
    "size": [317.4000244140625,
      58],
    "flags": {},
    "order": 12,
    "mode": 0,
    "inputs": [{
      "name": "conditioning",
      "type": "BIZYAIR_CONDITIONING",
      "link": 41
    }],
    "outputs": [{
      "name": "BIZYAIR_CONDITIONING",
      "type": "BIZYAIR_CONDITIONING",
      "slot_index": 0,
      "links": [42]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir FluxGuidance",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": [3.5],
    "color": "#233",
    "bgcolor": "#355"
  },
  {
    "id": 22,
    "type": "BizyAir_BasicGuider",
    "pos": [61.818603515625,
      224.58363342285156],
    "size": [222.3482666015625,
      46],
    "flags": {},
    "order": 14,
    "mode": 0,
    "inputs": [{
      "name": "model",
      "type": "BIZYAIR_MODEL",
      "link": 54
    },
    {
      "name": "conditioning",
      "type": "BIZYAIR_CONDITIONING",
      "link": 42
    }],
    "outputs": [{
      "name": "GUIDER",
      "type": "GUIDER",
      "slot_index": 0,
      "links": [30]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir BasicGuider",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": []
  },
  {
    "id": 27,
    "type": "EmptySD3LatentImage",
    "pos": [-57.73008728027344,
      359.7754211425781],
    "size": [315,
      126],
    "flags": {},
    "order": 8,
    "mode": 0,
    "inputs": [{
      "name": "width",
      "type": "INT",
      "widget": { "name": "width" },
      "link": 112
    },
    {
      "name": "height",
      "type": "INT",
      "widget": { "name": "height" },
      "link": 113
    }],
    "outputs": [{
      "name": "LATENT",
      "type": "LATENT",
      "slot_index": 0,
      "links": [116]
    }],
    "properties": {
      "Node name for S&R": "EmptySD3LatentImage",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": [1024,
      1024,
      1]
  },
  {
    "id": 25,
    "type": "BizyAir_RandomNoise",
    "pos": [-37.490718841552734,
      533.4804077148438],
    "size": [315,
      82],
    "flags": {},
    "order": 2,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "NOISE",
      "type": "NOISE",
      "links": [37]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir RandomNoise",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": [685405196370802,
      "randomize"],
    "color": "#2a363b",
    "bgcolor": "#3f5159"
  },
  {
    "id": 13,
    "type": "BizyAir_SamplerCustomAdvanced",
    "pos": [883.3190307617188,
      40.37827682495117],
    "size": [272.3617858886719,
      124.53733825683594],
    "flags": {},
    "order": 16,
    "mode": 0,
    "inputs": [{
      "name": "noise",
      "type": "NOISE",
      "link": 37
    },
    {
      "name": "guider",
      "type": "GUIDER",
      "link": 30
    },
    {
      "name": "sampler",
      "type": "SAMPLER",
      "link": 19
    },
    {
      "name": "sigmas",
      "type": "SIGMAS",
      "link": 20
    },
    {
      "name": "latent_image",
      "type": "LATENT",
      "link": 116
    }],
    "outputs": [{
      "name": "output",
      "type": "LATENT",
      "slot_index": 0,
      "links": [24]
    },
    {
      "name": "denoised_output",
      "type": "LATENT",
      "links": null
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir SamplerCustomAdvanced",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": []
  },
  {
    "id": 30,
    "type": "BizyAir_ModelSamplingFlux",
    "pos": [459.6298828125,
      342.2543029785156],
    "size": [228.29257202148438,
      170],
    "flags": {},
    "order": 13,
    "mode": 0,
    "inputs": [{
      "name": "model",
      "type": "BIZYAIR_MODEL",
      "link": 133
    },
    {
      "name": "width",
      "type": "INT",
      "widget": { "name": "width" },
      "link": 115
    },
    {
      "name": "height",
      "type": "INT",
      "widget": { "name": "height" },
      "link": 114
    }],
    "outputs": [{
      "name": "BIZYAIR_MODEL",
      "type": "BIZYAIR_MODEL",
      "slot_index": 0,
      "links": [54,
        55]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir ModelSamplingFlux",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": [1.15,
      0.5,
      1024,
      1024]
  },
  {
    "id": 16,
    "type": "BizyAir_KSamplerSelect",
    "pos": [472.91021728515625,
      224.78750610351562],
    "size": [315,
      58],
    "flags": {},
    "order": 3,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "SAMPLER",
      "type": "SAMPLER",
      "links": [19]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir KSamplerSelect",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": ["euler"]
  },
  {
    "id": 17,
    "type": "BizyAir_BasicScheduler",
    "pos": [501.4884948730469,
      64.94931030273438],
    "size": [315,
      106],
    "flags": {},
    "order": 15,
    "mode": 0,
    "inputs": [{
      "name": "model",
      "type": "BIZYAIR_MODEL",
      "link": 55
    }],
    "outputs": [{
      "name": "SIGMAS",
      "type": "SIGMAS",
      "links": [20]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir BasicScheduler",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": ["simple",
      8,
      1]
  },
  {
    "id": 47,
    "type": "BizyAir_NunchakuFluxLoraLoader",
    "pos": [-272.8332214355469,
      752.6431274414062],
    "size": [340.20001220703125,
      82],
    "flags": { "collapsed": false },
    "order": 9,
    "mode": 0,
    "inputs": [{
      "name": "model",
      "type": "BIZYAIR_MODEL",
      "link": 131
    }],
    "outputs": [{
      "name": "BIZYAIR_MODEL",
      "type": "BIZYAIR_MODEL",
      "links": [132]
    }],
    "properties": { "Node name for S&R": "☁️BizyAir NunchakuFluxLoraLoader" },
    "widgets_values": ["FLUX.1-Turbo-Alpha_alimama_8steps",
      1,
      12239]
  },
  {
    "id": 48,
    "type": "BizyAir_NunchakuFluxLoraLoader",
    "pos": [-261.8963317871094,
      999.7728881835938],
    "size": [340.20001220703125,
      82],
    "flags": { "collapsed": false },
    "order": 11,
    "mode": 0,
    "inputs": [{
      "name": "model",
      "type": "BIZYAIR_MODEL",
      "link": 132
    }],
    "outputs": [{
      "name": "BIZYAIR_MODEL",
      "type": "BIZYAIR_MODEL",
      "links": [133]
    }],
    "properties": { "Node name for S&R": "☁️BizyAir NunchakuFluxLoraLoader" },
    "widgets_values": ["线性场景插画_（新版本）茶镜插画V1.1",
      1,
      27055]
  },
  {
    "id": 10,
    "type": "BizyAir_VAELoader",
    "pos": [509.30035400390625,
      587.8611450195312],
    "size": [210,
      58],
    "flags": {},
    "order": 4,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "vae",
      "type": "BIZYAIR_VAE",
      "slot_index": 0,
      "links": [12]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir VAELoader",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": ["flux/ae.sft"]
  },
  {
    "id": 8,
    "type": "BizyAir_VAEDecode",
    "pos": [783.0702514648438,
      594.851806640625],
    "size": [210,
      46],
    "flags": {},
    "order": 17,
    "mode": 0,
    "inputs": [{
      "name": "samples",
      "type": "LATENT",
      "link": 24
    },
    {
      "name": "vae",
      "type": "BIZYAIR_VAE",
      "link": 12
    }],
    "outputs": [{
      "name": "IMAGE",
      "type": "IMAGE",
      "slot_index": 0,
      "links": [9]
    }],
    "properties": {
      "Node name for S&R": "☁️BizyAir VAEDecode",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": []
  },
  {
    "id": 9,
    "type": "SaveImage",
    "pos": [1202.636962890625,
      -15.433220863342285],
    "size": [681.0266723632812,
      740.6705932617188],
    "flags": {},
    "order": 18,
    "mode": 0,
    "inputs": [{
      "name": "images",
      "type": "IMAGE",
      "link": 9
    }],
    "outputs": [],
    "properties": {
      "Node name for S&R": "SaveImage",
      "cnr_id": "comfy-core",
      "ver": "0.3.24"
    },
    "widgets_values": ["ComfyUI"]
  },
  {
    "id": 45,
    "type": "BizyAir_NunchakuFluxDiTLoader",
    "pos": [-731.4074096679688,
      417.3538513183594],
    "size": [315,
      202],
    "flags": {},
    "order": 5,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "BIZYAIR_MODEL",
      "type": "BIZYAIR_MODEL",
      "links": [131]
    }],
    "properties": { "Node name for S&R": "☁️BizyAir NunchakuFluxDiTLoader" },
    "widgets_values": ["svdq-int4-flux.1-dev",
      0,
      "nunchaku-fp16",
      "disable",
      0,
      "bfloat16",
      "enabled"]
  },
  {
    "id": 44,
    "type": "BizyAir_NunchakuTextEncoderLoader",
    "pos": [-750.048583984375,
      63.058860778808594],
    "size": [352.79998779296875,
      178],
    "flags": {},
    "order": 6,
    "mode": 0,
    "inputs": [],
    "outputs": [{
      "name": "BIZYAIR_CLIP",
      "type": "BIZYAIR_CLIP",
      "links": [127]
    }],
    "properties": { "Node name for S&R": "☁️BizyAir NunchakuTextEncoderLoader" },
    "widgets_values": ["flux",
      "t5xxl_fp16.safetensors",
      "clip_l.safetensors",
      512,
      "disable",
      "none"]
  },
  {
    "id": 50,
    "type": "BizyAir_NunchakuFluxLoraLoader",
    "pos": [501.7461853027344,
      -141.98281860351562],
    "size": [340.20001220703125,
      82],
    "flags": { "collapsed": false },
    "order": 7,
    "mode": 0,
    "inputs": [{
      "name": "model",
      "type": "BIZYAIR_MODEL",
      "link": null
    }],
    "outputs": [{
      "name": "BIZYAIR_MODEL",
      "type": "BIZYAIR_MODEL",
      "links": []
    }],
    "properties": { "Node name for S&R": "☁️BizyAir NunchakuFluxLoraLoader" },
    "widgets_values": ["FLUX.1-Turbo-Alpha_alimama_8steps",
      1,
      12239]
  }],
  "links": [[9,
    8,
    0,
    9,
    0,
    "IMAGE"],
  [12,
    10,
    0,
    8,
    1,
    "VAE"],
  [19,
    16,
    0,
    13,
    2,
    "SAMPLER"],
  [20,
    17,
    0,
    13,
    3,
    "SIGMAS"],
  [24,
    13,
    0,
    8,
    0,
    "LATENT"],
  [30,
    22,
    0,
    13,
    1,
    "GUIDER"],
  [37,
    25,
    0,
    13,
    0,
    "NOISE"],
  [41,
    6,
    0,
    26,
    0,
    "CONDITIONING"],
  [42,
    26,
    0,
    22,
    1,
    "CONDITIONING"],
  [54,
    30,
    0,
    22,
    0,
    "MODEL"],
  [55,
    30,
    0,
    17,
    0,
    "MODEL"],
  [112,
    34,
    0,
    27,
    0,
    "INT"],
  [113,
    35,
    0,
    27,
    1,
    "INT"],
  [114,
    35,
    0,
    30,
    2,
    "INT"],
  [115,
    34,
    0,
    30,
    1,
    "INT"],
  [116,
    27,
    0,
    13,
    4,
    "LATENT"],
  [127,
    44,
    0,
    6,
    0,
    "CLIP"],
  [131,
    45,
    0,
    47,
    0,
    "BIZYAIR_MODEL"],
  [132,
    47,
    0,
    48,
    0,
    "BIZYAIR_MODEL"],
  [133,
    48,
    0,
    30,
    0,
    "BIZYAIR_MODEL"]],
  "groups": [{
    "id": 1,
    "title": "生图尺寸&种子",
    "bounding": [-344.5868835449219,
      276.12152099609375,
      754.7726440429688,
      350.9830017089844],
    "color": "#8A8",
    "font_size": 24,
    "flags": {}
  },
  {
    "id": 2,
    "title": "文本",
    "bounding": [-349.6773986816406,
    -73.68375396728516,
      754.2839965820312,
      313.84674072265625],
    "color": "#3f789e",
    "font_size": 24,
    "flags": {}
  },
  {
    "id": 3,
    "title": "采样迭代",
    "bounding": [431.2099914550781,
      -58.87147521972656,
      748.9089965820312,
      547.6236572265625],
    "color": "#3f789e",
    "font_size": 24,
    "flags": {}
  },
  {
    "id": 4,
    "title": "加速 LoRA 模型",
    "bounding": [-338.3809509277344,
      654.0267333984375,
      748.8391723632812,
      227.002197265625],
    "color": "#A88",
    "font_size": 24,
    "flags": {}
  },
  {
    "id": 5,
    "title": "滤镜 LoRA 模型",
    "bounding": [-335.6103515625,
      910.7017822265625,
      739.9774780273438,
      219.34869384765625],
    "color": "#b58b2a",
    "font_size": 24,
    "flags": {}
  },
  {
    "id": 6,
    "title": "VAE Decode",
    "bounding": [440.6437683105469,
      510.34979248046875,
      741.9368896484375,
      185.2445068359375],
    "color": "#3f789e",
    "font_size": 24,
    "flags": {}
  },
  {
    "id": 7,
    "title": "Dit & T5",
    "bounding": [-787.6206665039062,
    -66.6513900756836,
      408.05120849609375,
      1201.766357421875],
    "color": "#3f789e",
    "font_size": 24,
    "flags": {}
  }],
  "config": {},
  "extra": {
    "ds": {
      "scale": 0.4892296216087236,
      "offset": [1072.1568914813442,
        340.2537186084016]
    },
    "groupNodes": {
      "EmptyLatentImage": {
        "nodes": [{
          "type": "PrimitiveNode",
          "pos": [432,
            480],
          "size": {
            "0": 210,
            "1": 82
          },
          "flags": {},
          "order": 6,
          "mode": 0,
          "outputs": [{
            "name": "INT",
            "type": "INT",
            "links": [],
            "widget": { "name": "height" },
            "slot_index": 0
          }],
          "title": "height",
          "properties": { "Run widget replace on values": false },
          "color": "#323",
          "bgcolor": "#535",
          "index": 0
        },
        {
          "type": "PrimitiveNode",
          "pos": [672,
            480],
          "size": {
            "0": 210,
            "1": 82
          },
          "flags": {},
          "order": 7,
          "mode": 0,
          "outputs": [{
            "name": "INT",
            "type": "INT",
            "links": [],
            "slot_index": 0,
            "widget": { "name": "width" }
          }],
          "title": "width",
          "properties": { "Run widget replace on values": false },
          "color": "#323",
          "bgcolor": "#535",
          "index": 1
        },
        {
          "type": "EmptySD3LatentImage",
          "pos": [480,
            624],
          "size": {
            "0": 315,
            "1": 106
          },
          "flags": {},
          "order": 10,
          "mode": 0,
          "inputs": [{
            "name": "width",
            "type": "INT",
            "link": null,
            "widget": { "name": "width" }
          },
          {
            "name": "height",
            "type": "INT",
            "link": null,
            "widget": { "name": "height" }
          }],
          "outputs": [{
            "name": "LATENT",
            "type": "LATENT",
            "links": [],
            "shape": 3,
            "slot_index": 0
          }],
          "properties": { "Node name for S&R": "EmptySD3LatentImage" },
          "widgets_values": [1024,
            1024,
            1],
          "index": 2
        }],
        "links": [[1,
          0,
          2,
          0,
          34,
          "INT"],
        [0,
          0,
          2,
          1,
          35,
          "INT"]],
        "external": [[0,
          0,
          "INT"],
        [1,
          0,
          "INT"],
        [2,
          0,
          "LATENT"]],
        "config": {
          "0": {
            "output": { "0": { "name": "height" } },
            "input": { "value": { "visible": true } }
          },
          "1": {
            "output": { "0": { "name": "width" } },
            "input": { "value": { "visible": true } }
          },
          "2": {
            "input": {
              "width": { "visible": false },
              "height": { "visible": false }
            }
          }
        }
      }
    },
    "node_versions": { "comfy-core": "0.3.24" },
    "frontendVersion": "1.19.9"
  },
  "version": 0.4
}