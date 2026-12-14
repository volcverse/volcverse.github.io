/* JiT-World teaser: one canvas, seven chapters.
   1 agents build the lakeside-park box world ahead of the user (its real world.json and
     camera path, drawn in isometric), 2 the engine projects it to 2D boxes, 3 the video
     model renders, 4 training pairs come from tracking boxes in ordinary videos (a schematic),
   then three interaction cases, 5 state persists out of sight, 6 limitations.
   Real clips come from the stacked demo videos (gen / 2D boxes / 3D world, 832 x 480 each)
   and are never drawn larger than their native size. */
(function () {
  "use strict";

  var root = document.getElementById("teaser");
  if (!root) return;

  var BASE = "assets/demos/";
  var VW = 832, VH = 480;
  var LAYER_Y = { gen: 0, boxes: VH, world: 2 * VH };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var canvas = root.querySelector("canvas");
  var ctx = canvas.getContext("2d");
  var tag = root.querySelector(".t-layer");

  var CLIPS = {
    lake: "lakeside-park-steady-path",
    towel: "twohands-fold-towel-motion3",
    box: "tea-box-close-reopen-pinned-history",
    carry: "carry-angle-0",
    walker: "park-yellow-walker",
    duck: "pond-duck-side-gh1400"
  };

  /* Box world of the lakeside-park-steady-path demo (from its world.json and camera_path.json).
     flat: [color, floor polygon]; objs: [id, x0, y0, z0, x1, y1, z1, color]; cam: positions (m). */
  var LAKE = {"ground":"#749562","flat":[["#64a1b2",[[-26.0,24.0],[7.0,24.0],[7.0,52.0],[-26.0,52.0]]],["#93aa70",[[3.0,51.0],[34.0,51.0],[34.0,100.0],[3.0,100.0]]],["#c5b294",[[-1.87,-2.29],[3.53,-3.55],[3.62,-2.84],[-1.75,-1.59]]],["#c5b294",[[-1.75,-1.59],[3.62,-2.84],[3.69,-2.13],[-1.61,-0.89]]],["#c5b294",[[-1.61,-0.89],[3.69,-2.13],[3.75,-1.41],[-1.47,-0.2]]],["#c5b294",[[-1.47,-0.2],[3.75,-1.41],[3.82,-0.7],[-1.32,0.5]]],["#c5b294",[[-1.32,0.5],[3.82,-0.7],[3.9,0.01],[-1.2,1.2]]],["#c5b294",[[-1.2,1.2],[3.9,0.01],[4.01,0.71],[-1.1,1.9]]],["#c5b294",[[-1.1,1.9],[4.01,0.71],[4.16,1.41],[-1.04,2.62]]],["#c5b294",[[-1.04,2.62],[4.16,1.41],[4.36,2.09],[-1.04,3.35]]],["#c5b294",[[-1.04,3.35],[4.36,2.09],[4.39,2.19],[-1.04,3.45]]],["#c5b294",[[-1.04,3.45],[4.39,2.19],[4.42,2.28],[-1.05,3.55]]],["#c5b294",[[-1.05,3.55],[4.42,2.28],[4.46,2.37],[-1.05,3.66]]],["#c5b294",[[-1.05,3.66],[4.46,2.37],[4.49,2.47],[-1.06,3.76]]],["#c5b294",[[-1.06,3.76],[4.49,2.47],[4.53,2.56],[-1.06,3.86]]],["#c5b294",[[-1.06,3.86],[4.53,2.56],[4.56,2.65],[-1.07,3.97]]],["#c5b294",[[-1.07,3.97],[4.56,2.65],[4.6,2.75],[-1.08,4.07]]],["#c5b294",[[-1.08,4.07],[4.6,2.75],[4.64,2.84],[-1.08,4.17]]],["#c5b294",[[-1.08,4.17],[4.64,2.84],[4.71,3.0],[-1.09,4.35]]],["#c5b294",[[-1.09,4.35],[4.71,3.0],[4.78,3.16],[-1.1,4.53]]],["#c5b294",[[-1.1,4.53],[4.78,3.16],[4.85,3.31],[-1.11,4.7]]],["#c5b294",[[-1.11,4.7],[4.85,3.31],[4.93,3.47],[-1.11,4.88]]],["#c5b294",[[-1.11,4.88],[4.93,3.47],[5.01,3.63],[-1.12,5.05]]],["#c5b294",[[-1.12,5.05],[5.01,3.63],[5.08,3.78],[-1.13,5.23]]],["#c5b294",[[-1.13,5.23],[5.08,3.78],[5.15,3.94],[-1.13,5.4]]],["#c5b294",[[-1.13,5.4],[5.15,3.94],[5.21,4.1],[-1.14,5.58]]],["#c5b294",[[-1.14,5.58],[5.21,4.1],[5.32,4.45],[-1.14,5.96]]],["#c5b294",[[-1.14,5.96],[5.32,4.45],[5.39,4.81],[-1.15,6.33]]],["#c5b294",[[-1.15,6.33],[5.39,4.81],[5.45,5.17],[-1.15,6.71]]],["#c5b294",[[-1.15,6.71],[5.45,5.17],[5.48,5.54],[-1.14,7.08]]],["#c5b294",[[-1.14,7.08],[5.48,5.54],[5.51,5.9],[-1.14,7.45]]],["#c5b294",[[-1.14,7.45],[5.51,5.9],[5.54,6.27],[-1.13,7.83]]],["#c5b294",[[-1.13,7.83],[5.54,6.27],[5.58,6.64],[-1.12,8.2]]],["#c5b294",[[-1.12,8.2],[5.58,6.64],[5.63,7.0],[-1.1,8.57]]],["#c5b294",[[-1.1,8.57],[5.63,7.0],[5.79,7.81],[-1.06,9.41]]],["#c5b294",[[-1.06,9.41],[5.79,7.81],[5.96,8.62],[-1.01,10.25]]],["#c5b294",[[-1.01,10.25],[5.96,8.62],[6.16,9.43],[-0.95,11.09]]],["#c5b294",[[-0.95,11.09],[6.16,9.43],[6.37,10.24],[-0.87,11.93]]],["#c5b294",[[-0.87,11.93],[6.37,10.24],[6.58,11.05],[-0.78,12.76]]],["#c5b294",[[-0.78,12.76],[6.58,11.05],[6.8,11.85],[-0.67,13.59]]],["#c5b294",[[-0.67,13.59],[6.8,11.85],[7.01,12.66],[-0.54,14.42]]],["#c5b294",[[-0.54,14.42],[7.01,12.66],[7.23,13.46],[-0.4,15.24]]],["#c5b294",[[-0.4,15.24],[7.23,13.46],[7.5,14.44],[-0.21,16.24]]],["#c5b294",[[-0.21,16.24],[7.5,14.44],[7.78,15.42],[0.0,17.23]]],["#c5b294",[[0.0,17.23],[7.78,15.42],[8.09,16.39],[0.22,18.23]]],["#c5b294",[[0.22,18.23],[8.09,16.39],[8.43,17.36],[0.42,19.22]]],["#c5b294",[[0.42,19.22],[8.43,17.36],[8.8,18.32],[0.61,20.22]]],["#c5b294",[[0.61,20.22],[8.8,18.32],[9.17,19.27],[0.79,21.23]]],["#c5b294",[[0.79,21.23],[9.17,19.27],[9.55,20.23],[0.97,22.23]]],["#c5b294",[[0.97,22.23],[9.55,20.23],[9.92,21.19],[1.14,23.23]]],["#769f4d",[[3.53,-3.55],[11.32,-5.36],[11.41,-4.66],[3.62,-2.84]]],["#769f4d",[[3.62,-2.84],[11.41,-4.66],[11.48,-3.94],[3.69,-2.13]]],["#769f4d",[[3.69,-2.13],[11.48,-3.94],[11.54,-3.23],[3.75,-1.41]]],["#769f4d",[[3.75,-1.41],[11.54,-3.23],[11.61,-2.51],[3.82,-0.7]]],["#769f4d",[[3.82,-0.7],[11.61,-2.51],[11.69,-1.8],[3.9,0.01]]],["#769f4d",[[3.9,0.01],[11.69,-1.8],[11.8,-1.1],[4.01,0.71]]],["#769f4d",[[4.01,0.71],[11.8,-1.1],[11.95,-0.41],[4.16,1.41]]],["#769f4d",[[4.16,1.41],[11.95,-0.41],[12.15,0.28],[4.36,2.09]]],["#769f4d",[[-7.71,-0.93],[-1.87,-2.29],[-1.75,-1.59],[-7.59,-0.23]]],["#769f4d",[[-7.59,-0.23],[-1.75,-1.59],[-1.61,-0.89],[-7.46,0.47]]],["#769f4d",[[-7.46,0.47],[-1.61,-0.89],[-1.47,-0.2],[-7.31,1.16]]],["#769f4d",[[-7.31,1.16],[-1.47,-0.2],[-1.32,0.5],[-7.17,1.86]]],["#769f4d",[[-7.17,1.86],[-1.32,0.5],[-1.2,1.2],[-7.04,2.56]]],["#769f4d",[[-7.04,2.56],[-1.2,1.2],[-1.1,1.9],[-6.94,3.27]]],["#769f4d",[[-6.94,3.27],[-1.1,1.9],[-1.04,2.62],[-6.89,3.98]]],["#769f4d",[[-6.89,3.98],[-1.04,2.62],[-1.04,3.35],[-6.88,4.71]]],["#769f4d",[[4.36,2.09],[12.15,0.28],[12.18,0.37],[4.39,2.19]]],["#769f4d",[[4.39,2.19],[12.18,0.37],[12.22,0.46],[4.42,2.28]]],["#769f4d",[[4.42,2.28],[12.22,0.46],[12.25,0.56],[4.46,2.37]]],["#769f4d",[[4.46,2.37],[12.25,0.56],[12.28,0.65],[4.49,2.47]]],["#769f4d",[[4.49,2.47],[12.28,0.65],[12.32,0.75],[4.53,2.56]]],["#769f4d",[[4.53,2.56],[12.32,0.75],[12.36,0.84],[4.56,2.65]]],["#769f4d",[[4.56,2.65],[12.36,0.84],[12.39,0.93],[4.6,2.75]]],["#769f4d",[[4.6,2.75],[12.39,0.93],[12.43,1.03],[4.64,2.84]]],["#769f4d",[[-6.88,4.71],[-1.04,3.35],[-1.04,3.45],[-6.88,4.81]]],["#769f4d",[[-6.88,4.81],[-1.04,3.45],[-1.05,3.55],[-6.89,4.92]]],["#769f4d",[[-6.89,4.92],[-1.05,3.55],[-1.05,3.66],[-6.89,5.02]]],["#769f4d",[[-6.89,5.02],[-1.05,3.66],[-1.06,3.76],[-6.9,5.12]]],["#769f4d",[[-6.9,5.12],[-1.06,3.76],[-1.06,3.86],[-6.91,5.23]]],["#769f4d",[[-6.91,5.23],[-1.06,3.86],[-1.07,3.97],[-6.91,5.33]]],["#769f4d",[[-6.91,5.33],[-1.07,3.97],[-1.08,4.07],[-6.92,5.43]]],["#769f4d",[[-6.92,5.43],[-1.08,4.07],[-1.08,4.17],[-6.93,5.54]]],["#769f4d",[[4.64,2.84],[12.43,1.03],[12.5,1.18],[4.71,3.0]]],["#769f4d",[[4.71,3.0],[12.5,1.18],[12.57,1.34],[4.78,3.16]]],["#769f4d",[[4.78,3.16],[12.57,1.34],[12.65,1.5],[4.85,3.31]]],["#769f4d",[[4.85,3.31],[12.65,1.5],[12.72,1.65],[4.93,3.47]]],["#769f4d",[[4.93,3.47],[12.72,1.65],[12.8,1.81],[5.01,3.63]]],["#769f4d",[[5.01,3.63],[12.8,1.81],[12.87,1.97],[5.08,3.78]]],["#769f4d",[[5.08,3.78],[12.87,1.97],[12.94,2.13],[5.15,3.94]]],["#769f4d",[[5.15,3.94],[12.94,2.13],[12.99,2.29],[5.21,4.1]]],["#769f4d",[[-6.93,5.54],[-1.08,4.17],[-1.09,4.35],[-6.93,5.71]]],["#769f4d",[[-6.93,5.71],[-1.09,4.35],[-1.1,4.53],[-6.94,5.89]]],["#769f4d",[[-6.94,5.89],[-1.1,4.53],[-1.11,4.7],[-6.95,6.06]]],["#769f4d",[[-6.95,6.06],[-1.11,4.7],[-1.11,4.88],[-6.96,6.24]]],["#769f4d",[[-6.96,6.24],[-1.11,4.88],[-1.12,5.05],[-6.96,6.41]]],["#769f4d",[[-6.96,6.41],[-1.12,5.05],[-1.13,5.23],[-6.97,6.59]]],["#769f4d",[[-6.97,6.59],[-1.13,5.23],[-1.13,5.4],[-6.97,6.76]]],["#769f4d",[[-6.97,6.76],[-1.13,5.4],[-1.14,5.58],[-6.97,6.94]]],["#769f4d",[[5.21,4.1],[12.99,2.29],[13.09,2.64],[5.32,4.45]]],["#769f4d",[[5.32,4.45],[13.09,2.64],[13.14,3.0],[5.39,4.81]]],["#769f4d",[[5.39,4.81],[13.14,3.0],[13.17,3.37],[5.45,5.17]]],["#769f4d",[[5.45,5.17],[13.17,3.37],[13.18,3.74],[5.48,5.54]]],["#769f4d",[[5.48,5.54],[13.18,3.74],[13.18,4.12],[5.51,5.9]]],["#769f4d",[[5.51,5.9],[13.18,4.12],[13.17,4.49],[5.54,6.27]]],["#769f4d",[[5.54,6.27],[13.17,4.49],[13.17,4.87],[5.58,6.64]]],["#769f4d",[[5.58,6.64],[13.17,4.87],[13.18,5.24],[5.63,7.0]]],["#769f4d",[[-6.97,6.94],[-1.14,5.58],[-1.14,5.96],[-6.97,7.31]]],["#769f4d",[[-6.97,7.31],[-1.14,5.96],[-1.15,6.33],[-6.96,7.69]]],["#769f4d",[[-6.96,7.69],[-1.15,6.33],[-1.15,6.71],[-6.94,8.06]]],["#769f4d",[[-6.94,8.06],[-1.15,6.71],[-1.14,7.08],[-6.92,8.43]]],["#769f4d",[[-6.92,8.43],[-1.14,7.08],[-1.14,7.45],[-6.89,8.79]]],["#769f4d",[[-6.89,8.79],[-1.14,7.45],[-1.13,7.83],[-6.85,9.16]]],["#769f4d",[[-6.85,9.16],[-1.13,7.83],[-1.12,8.2],[-6.81,9.52]]],["#769f4d",[[-6.81,9.52],[-1.12,8.2],[-1.1,8.57],[-6.76,9.89]]],["#769f4d",[[5.63,7.0],[13.18,5.24],[13.22,6.08],[5.79,7.81]]],["#769f4d",[[5.79,7.81],[13.22,6.08],[13.27,6.92],[5.96,8.62]]],["#769f4d",[[5.96,8.62],[13.27,6.92],[13.33,7.76],[6.16,9.43]]],["#769f4d",[[6.16,9.43],[13.33,7.76],[13.4,8.6],[6.37,10.24]]],["#769f4d",[[6.37,10.24],[13.4,8.6],[13.47,9.44],[6.58,11.05]]],["#769f4d",[[6.58,11.05],[13.47,9.44],[13.55,10.28],[6.8,11.85]]],["#769f4d",[[6.8,11.85],[13.55,10.28],[13.63,11.11],[7.01,12.66]]],["#769f4d",[[7.01,12.66],[13.63,11.11],[13.71,11.95],[7.23,13.46]]],["#769f4d",[[-6.76,9.89],[-1.1,8.57],[-1.06,9.41],[-6.64,10.71]]],["#769f4d",[[-6.64,10.71],[-1.06,9.41],[-1.01,10.25],[-6.49,11.53]]],["#769f4d",[[-6.49,11.53],[-1.01,10.25],[-0.95,11.09],[-6.33,12.34]]],["#769f4d",[[-6.33,12.34],[-0.95,11.09],[-0.87,11.93],[-6.15,13.16]]],["#769f4d",[[-6.15,13.16],[-0.87,11.93],[-0.78,12.76],[-5.95,13.96]]],["#769f4d",[[-5.95,13.96],[-0.78,12.76],[-0.67,13.59],[-5.73,14.77]]],["#769f4d",[[-5.73,14.77],[-0.67,13.59],[-0.54,14.42],[-5.5,15.57]]],["#769f4d",[[-5.5,15.57],[-0.54,14.42],[-0.4,15.24],[-5.26,16.37]]],["#769f4d",[[7.23,13.46],[13.71,11.95],[13.84,12.96],[7.5,14.44]]],["#769f4d",[[7.5,14.44],[13.84,12.96],[14.01,13.97],[7.78,15.42]]],["#769f4d",[[7.78,15.42],[14.01,13.97],[14.23,14.96],[8.09,16.39]]],["#769f4d",[[8.09,16.39],[14.23,14.96],[14.52,15.94],[8.43,17.36]]],["#769f4d",[[8.43,17.36],[14.52,15.94],[14.88,16.9],[8.8,18.32]]],["#769f4d",[[8.8,18.32],[14.88,16.9],[15.25,17.86],[9.17,19.27]]],["#769f4d",[[9.17,19.27],[15.25,17.86],[15.63,18.81],[9.55,20.23]]],["#769f4d",[[9.55,20.23],[15.63,18.81],[16.0,19.77],[9.92,21.19]]]],"objs":[["tree_0",-5.17,2.83,0.0,-4.83,3.17,3.5,"#6c5235"],["tree_1",-6.25,1.9,2.12,-3.75,4.1,5.38,"#457c54"],["tree_2",6.47,8.74,0.0,6.95,9.09,3.43,"#6c5235"],["tree_3",4.99,7.81,2.08,8.43,10.01,5.27,"#458254"],["tree_4",-9.18,11.82,0.0,-8.82,12.18,4.9,"#6c5235"],["tree_5",-10.25,10.9,2.98,-7.75,13.1,7.53,"#458554"],["tree_6",-2.16,19.92,0.0,-1.5,20.27,3.39,"#6c5235"],["tree_7",-4.16,18.99,2.06,0.5,21.19,5.2,"#458f54"],["tree_8",19.82,19.82,0.0,20.18,20.18,4.9,"#6c5235"],["tree_9",18.75,18.9,2.98,21.25,21.1,7.53,"#458d54"],["tree_10",23.82,33.83,0.0,24.18,34.17,3.5,"#6c5235"],["tree_11",22.75,32.9,2.12,25.25,35.1,5.38,"#457d54"],["tree_12",5.07,51.53,0.0,5.61,51.88,3.61,"#6c5235"],["tree_13",3.43,50.61,2.19,7.25,52.81,5.54,"#459554"],["tree_14",18.92,50.31,0.0,19.75,50.66,4.64,"#6c5235"],["tree_15",16.37,49.38,2.82,22.3,51.58,7.13,"#457c54"],["tree_16",-2.17,73.83,0.0,-1.82,74.17,4.9,"#6c5235"],["tree_17",-3.25,72.9,2.98,-0.75,75.1,7.53,"#458754"],["tree_18",15.82,85.83,0.0,16.18,86.17,3.5,"#6c5235"],["tree_19",14.75,84.9,2.12,17.25,87.1,5.38,"#459354"],["bench_20",8.6,30.0,0.05,9.4,32.0,0.95,"#896949"],["bench_21",9.6,42.0,0.05,10.4,44.0,0.95,"#896949"],["column_22",21.89,51.89,0.0,22.11,52.11,3.2,"#937857"],["column_23",21.89,56.89,0.0,22.11,57.11,3.2,"#937857"],["column_24",26.89,51.89,0.0,27.11,52.11,3.2,"#937857"],["column_25",26.89,56.89,0.0,27.11,57.11,3.2,"#937857"],["roof_26",21.25,51.25,3.15,27.75,57.75,3.45,"#997759"],["table_27",23.6,53.85,0.0,25.4,55.15,1.5,"#b39d77"],["boat_28",-7.85,36.75,0.0,-6.15,41.25,0.6,"#b4834c"],["rock_29",5.0,22.5,0.0,7.0,25.5,1.4,"#92998c"],["tree_30",-2.17,82.83,0.0,-1.82,83.17,4.2,"#6c5235"],["tree_31",-3.25,81.9,2.55,-0.75,84.1,6.45,"#459054"],["tree_32",14.82,86.83,0.0,15.18,87.17,3.5,"#6c5235"],["tree_33",13.75,85.9,2.12,16.25,88.1,5.38,"#459454"],["tree_34",-8.18,95.83,0.0,-7.83,96.17,5.6,"#6c5235"],["tree_35",-9.25,94.9,3.4,-6.75,97.1,8.6,"#457f54"],["tree_36",9.82,104.83,0.0,10.18,105.17,4.2,"#6c5235"],["tree_37",8.75,103.9,2.55,11.25,106.1,6.45,"#458854"],["tree_38",22.82,98.83,0.0,23.18,99.17,4.9,"#6c5235"],["tree_39",21.75,97.9,2.98,24.25,100.1,7.53,"#458254"],["tree_40",-11.18,114.83,0.0,-10.82,115.17,5.6,"#6c5235"],["tree_41",-12.25,113.9,3.4,-9.75,116.1,8.6,"#459254"],["tree_42",17.82,120.83,0.0,18.18,121.17,4.9,"#6c5235"],["tree_43",16.75,119.9,2.98,19.25,122.1,7.53,"#457a54"],["flowers_44",-3.0,74.5,0.0,1.0,77.5,1.0,"#be8a8d"],["bench_45",12.0,79.65,0.0,14.0,80.35,1.0,"#8d6e4b"]],"cam":[[0.0,0.0],[0.17,0.72],[0.33,1.43],[0.5,2.15],[0.67,2.87],[0.84,3.59],[1.0,4.3],[1.17,5.02],[1.34,5.74],[1.5,6.46],[1.67,7.17],[1.84,7.89],[2.01,8.61],[2.17,9.33],[2.33,10.0]],"yaw":13.11,"fov":75};

  /* dur: seconds on screen. slow: the chapter's animation runs this many times slower than
     it was designed, so there is time to read; the rest of dur holds the final state. */
  var CH = [
    { id: "goal", say: "", label: "Goal", dur: 12.8, clip: null, preload: ["lake"],
      kicker: "1 · The goal",
      title: "Unbounded, real-time, stateful",
      body: "Our goal is a world with no edges, generated in real time as you move, that remembers every change. Previous proxy-based methods render predefined scenes, rather than a world that keeps generating as you go. JiT-World is the first world model built for all three, by building the world just in time where the user goes." },
    { id: "build", say: "Agents build the world as 3D boxes, streamed in real time just before you arrive.", label: "Build", dur: 10, slow: 1.4, clip: null, preload: ["lake"],
      kicker: "2 · Agents build ahead",
      title: "Regions are laid out before you arrive",
      body: "As you walk, a construction agent plans the unexplored space around you and ahead of you as 3D boxes. A box is only a position and a size, so a new region is ready in time.",
      extra: '<div class="t-bars"><p>Output tokens, 96-object scene</p>' +
             '<div class="t-bar box" style="--v:8.75%"><span>3D boxes</span><b>981</b></div>' +
             '<div class="t-bar mesh" style="--v:100%"><span>Coarse mesh</span><b>11,214</b></div></div>' },
    { id: "project", say: "Projected 2D boxes bridge coding and video.", label: "Project", dur: 7, slow: 1.5, clip: "lake", start: 0, hold: true,
      kicker: "3 · The engine projects",
      title: "Boxes become 2D under your camera",
      body: "The world engine keeps every entity as a 3D box. Each frame, the visible boxes are projected into the user's view." },
    { id: "render", say: "A video model turns 2D boxes into video, without seeing any 3D proxy.", label: "Render", dur: 8, slow: 1.4, clip: "lake", start: 0, preload: ["towel", "box", "carry"],
      kicker: "4 · The video model renders",
      title: "Video priors fill in the rest",
      body: "A streaming video model turns the 2D boxes into video. Shape, appearance and motion come from the model.",
      extra: '<p class="t-stat"><b>1.26 s</b> per 17-frame block at 832 × 480</p>' },
    { id: "interact", say: "Beyond exploration, it supports both user and NPC interactions.", label: "Interact", dur: 0, preload: ["walker", "duck"],
      cases: [
        { clip: "towel", start: 6.8, dur: 10.2, title: "Fold a towel", note: "two hands, first person" },
        { clip: "box", start: 0, dur: 10.6, title: "Close and reopen a box", note: "the medallion inside stays put" },
        { clip: "carry", start: 1.0, dur: 7.6, title: "Carry a crate", note: "pick it up and set it down nearby" }
      ],
      kicker: "5 · Interact",
      title: "Boxes say where things go",
      body: "The user and the NPCs act by moving boxes. The video model works out hands, bodies and contact.",
      extra: '<ol class="t-cases"><li>Fold a towel</li><li>Close and reopen a box</li><li>Carry a crate</li></ol>' },
    { id: "persist", say: "Changes stay, even when you look away.", label: "Persist", dur: 0,
      // phases: when the camera turns away and comes back (seconds, from each camera_path.json)
      cases: [
        { clip: "walker", start: 0, dur: 10.8, title: "A pedestrian keeps walking", note: "botanical garden",
          away: "Out of view, the NPC program runs: keep walking to the right",
          back: 8.2, phases: [[0, 1.4, "In view"], [1.4, 6.6, "Camera looks away"], [6.6, 9.92, "Back"]] },
        { clip: "duck", start: 0, dur: 10.8, title: "A duck drifts behind an island", note: "garden pond",
          away: "Out of view, the duck keeps drifting behind the planting island",
          back: 7.4, phases: [[0, 1.4, "In view"], [1.4, 6.2, "Camera looks away"], [6.2, 9.92, "Back"]] }
      ],
      kicker: "7 · Out of sight",
      title: "Changes stay, even out of sight",
      body: "Things keep moving after they leave the view. The pedestrian keeps walking while the camera looks away, and the duck keeps drifting behind the island. When the camera returns, each is where the world state says it is.",
      extra: '<ol class="t-cases"><li>A pedestrian keeps walking</li><li>A duck drifts behind an island</li></ol>' },
    { id: "learn", say: "Training pairs come from in-the-wild videos, with no 3D labels.", label: "Train", dur: 9, slow: 1.45, clip: null,
      kicker: "6 · Trained without 3D",
      title: "Training pairs come from in-the-wild videos",
      body: "Objects in ordinary videos are tracked into 2D boxes, so every clip becomes a training pair. No 3D annotation or scene reconstruction is needed.",
      extra: '<p class="t-stat"><b>0.691</b> box IoU, next best 0.512</p>' +
             '<p class="t-stat"><b>3.80</b> / 4 action completion</p>' },
    { id: "limits", label: "Outlook", dur: 0, clip: null,
      // big cards: what JiT-World offers, where it can go, what it means for games
      cases: [
        // limitation and contribution on one card, shown together
        { dur: 7.0, groups: [
          { lines: ["Due to limited resources, our video model", "is trained at small scale,", "so fine details are still imperfect."], color: "#c3cee4", scale: 0.8 },
          { lines: ["Nevertheless, JiT-World shows that", "worlds can be built on demand", "as you explore, and offers", "insights for future work."], color: "#ffffff", scale: 1 } ] },
        { dur: 5.5, anim: "grow", lines: ["As coding agents and", "video models improve,", "JiT-World improves", "with them."] },
        { dur: 8.5, anim: "games", accentFirst: true, lines: ["Toward AI-native game worlds:", "open worlds that extend", "as players explore, and", "interactions that no one", "scripted in advance."] }
      ],
      kicker: "", title: "", body: "", extra: "" }
  ];
  CH.forEach(function (c) {
    if (!c.cases) return;
    var acc = 0;
    c.cases.forEach(function (k) { k.t0 = acc; acc += k.dur; });
    c.dur = acc;
  });
  // subtitles: the chapter text sentence by sentence, then the numbers that used to sit beside it
  var TITLE_T = 3.0;   // seconds the lower-third title stays at the start of each chapter
  var MORE = {
    build: ["A 96-object scene takes 981 output tokens as 3D boxes and 11,214 as coarse meshes."],
    render: ["Each 17-frame block takes 1.26 s."],
    learn: ["It follows boxes most closely: box IoU 0.691, next best 0.512."]
  };
  CH.forEach(function (c) {
    c.lines = Film.sentences(c.body).concat(MORE[c.id] || []);
  });
  var TOTAL = 0;
  CH.forEach(function (c) { c.t0 = TOTAL; TOTAL += c.dur; });

  /* ── small helpers ── */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function easeOut(v) { v = clamp(v); return 1 - Math.pow(1 - v, 3); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return "rgb(" + r + "," + g + "," + b + ")";
  }
  var FONT = "Archivo, 'Helvetica Neue', Arial, sans-serif";

  /* ── videos ── */
  var videos = {};
  function video(key) {
    if (!key) return null;
    if (!videos[key]) {
      var v = document.createElement("video");
      v.muted = true; v.loop = false; v.playsInline = true; v.preload = "auto";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none";
      v.src = BASE + CLIPS[key] + ".mp4";
      root.appendChild(v);
      videos[key] = v;
    }
    return videos[key];
  }
  // which clip a chapter shows at local time l (chapters with cases switch clips)
  function clipAt(c, l) {
    if (!c.cases) return { key: c.clip, start: c.start || 0, local: l, idx: 0, hold: !!c.hold };
    for (var i = c.cases.length - 1; i >= 0; i--) {
      var k = c.cases[i];
      if (l >= k.t0) return { key: k.clip, start: k.start, local: l - k.t0, idx: i, item: k };
    }
  }
  var needSeek = true;   // seek once when a clip starts or the user jumps, then let it play
  function syncVideo(cl) {
    for (var k in videos) if (k !== cl.key && !videos[k].paused) videos[k].pause();
    var v = video(cl.key);
    if (!v) return;
    // hold: the clip stays on its start frame, so the next chapter can play it on from there without a jump
    if (cl.hold) {
      if (v.readyState >= 1 && Math.abs(v.currentTime - cl.start) > 0.04) { try { v.currentTime = cl.start; } catch (e) {} }
      if (!v.paused) v.pause();
      needSeek = true;
      return;
    }
    if (needSeek && v.readyState >= 1 && v.duration) {
      needSeek = false;
      var want = Math.min(cl.start + cl.local, v.duration - 0.05);
      if (Math.abs(v.currentTime - want) > 0.3 || v.ended) { try { v.currentTime = want; } catch (e) {} }
    }
    if (film && film.playing && film.visible) { if (v.paused && !v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    else if (!v.paused) v.pause();
  }

  /* ── canvas sizing ── */
  var cw = 0, chh = 0, dpr = 1;
  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(r.width), h = Math.round(r.height);
    if (w !== cw || h !== chh) {
      cw = w; chh = h;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    }
  }
  // the picture sits on top of the frame and is never drawn above native size; captions go below it
  function vrect() {
    var w = Math.min(cw, VW), h = w * VH / VW;
    return { x: (cw - w) / 2, y: Film.layout(cw, "top").top, w: w, h: h };
  }
  var G = 1; // chapter-level fade
  function layer(v, name, r, alpha, op) {
    if (!v || v.readyState < 2 || alpha <= 0) return false;
    ctx.save();
    ctx.globalAlpha = alpha * G;
    if (op) ctx.globalCompositeOperation = op;
    ctx.drawImage(v, 0, LAYER_Y[name], VW, VH, r.x, r.y, r.w, r.h);
    ctx.restore();
    return true;
  }
  function label(s, x, y, color, align, size, weight) {
    ctx.save();
    ctx.globalAlpha = G;
    ctx.font = (weight || 600) + " " + (size || 12) + "px " + FONT;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color || "#fff";
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function poly(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* ── chapter 1: the lakeside box world, grown band by band ahead of the camera ── */
  var XR = [-20, 30];
  var BANDS = [
    { y0: -6, y1: 8, t: 0.15 },
    { y0: 8, y1: 22, t: 1.3 },
    { y0: 22, y1: 36, t: 2.4 },
    { y0: 36, y1: 50, t: 3.5 },
    { y0: 50, y1: 64, t: 4.6 },
    { y0: 64, y1: 78, t: 6.0, ghost: true }
  ];
  function bandOf(y) {
    for (var i = 0; i < BANDS.length - 1; i++) if (y < BANDS[i].y1) return i;
    return BANDS.length - 2;
  }
  var objs = [];
  (function prepare() {
    var count = {};
    var list = LAKE.objs.map(function (o) {
      return { id: o[0], x0: o[1], y0: o[2], z0: o[3], x1: o[4], y1: o[5], z1: o[6], col: o[7] };
    }).filter(function (b) {
      return b.x1 > XR[0] && b.x0 < XR[1] && b.y1 > BANDS[0].y0 && b.y0 < BANDS[BANDS.length - 2].y1;
    });
    list.sort(function (a, b) { return (a.y0 + a.y1) - (b.y0 + b.y1); });
    list.forEach(function (b) {
      var cy = (b.y0 + b.y1) / 2;
      b.band = bandOf(cy);
      count[b.band] = (count[b.band] || 0) + 1;
      b.t = BANDS[b.band].t + 0.3 + 0.08 * count[b.band];
      // painter's order: larger (x - y) is nearer the viewer
      b.key = (b.x0 + b.x1) / 2 - cy + (b.z0 > 0.5 ? 0.02 : 0);
    });
    var roof = list.filter(function (b) { return /^roof/.test(b.id); })[0];
    if (roof) {
      var cols = list.filter(function (b) { return /^column/.test(b.id); });
      roof.key = Math.max.apply(null, cols.map(function (c) { return c.key; }).concat([roof.key])) + 0.1;
    }
    list.sort(function (a, b) { return a.key - b.key; });
    objs = list;
    LAKE.flat.forEach(function (f) {
      var ys = f[1].map(function (p) { return p[1]; });
      f.ymin = Math.min.apply(null, ys); f.ymax = Math.max.apply(null, ys);
    });
  })();

  var iso = { c: 7, ox: 0, oy: 0 };
  function isoFit() {
    // u = x, v = -y keeps left and right as the walker sees them; walking (+y) goes up-right.
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    [[XR[0], -6, 0], [XR[1], -6, 0], [XR[0], 64, 6], [XR[1], 64, 6], [XR[0], 64, 0], [XR[1], -6, 0]].forEach(function (p) {
      var sx = (p[0] + p[1]) * 0.866, sy = (p[0] - p[1]) * 0.5 - p[2];
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx); minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    });
    var R = vrect(), c = Math.min(R.w * 0.96 / (maxX - minX), R.h * 0.92 / (maxY - minY));
    iso.c = c;
    iso.ox = R.x + R.w / 2 - c * (minX + maxX) / 2;
    iso.oy = R.y + R.h / 2 - c * (minY + maxY) / 2 + 4;
  }
  function P(x, y, z) {
    var c = iso.c;
    return [iso.ox + (x + y) * 0.866 * c, iso.oy + (x - y) * 0.5 * c - z * c];
  }
  function quad(y0, y1) { return [P(XR[0], y0, 0), P(XR[1], y0, 0), P(XR[1], y1, 0), P(XR[0], y1, 0)]; }
  function faces(b, z1) {
    var x0 = b.x0, x1 = b.x1, y0 = b.y0, y1 = b.y1, z0 = b.z0;
    return {
      top: [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
      right: [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)],   // faces +x
      front: [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)]    // faces -y
    };
  }
  function drawGround(B, T, alpha) {
    var l = T - B.t;
    if (l <= 0) return;
    var a = easeOut(l / 0.55);
    ctx.save();
    ctx.translate(0, (1 - a) * 10);
    ctx.globalAlpha = alpha * a;
    var q = quad(B.y0, B.y1);
    poly(q); ctx.save(); ctx.clip();
    ctx.fillStyle = LAKE.ground; ctx.fill();
    LAKE.flat.forEach(function (f) {
      if (f.ymax < B.y0 || f.ymin > B.y1) return;
      ctx.fillStyle = f[0];
      poly(f[1].map(function (p) { return P(p[0], p[1], 0); }));
      ctx.fill();
    });
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 1;
    poly(q); ctx.stroke();
    ctx.restore();
  }
  function drawBox(b, T, alpha) {
    var l = T - b.t;
    if (l <= 0) return;
    var wire = clamp(l / 0.2) * (1 - clamp((l - 1.0) / 0.35));
    var grow = easeOut((l - 0.3) / 0.6);
    if (grow > 0) {
      var f = faces(b, b.z0 + (b.z1 - b.z0) * grow);
      ctx.globalAlpha = alpha * clamp(grow * 2);
      ctx.fillStyle = shade(b.col, 0.66); poly(f.front); ctx.fill();
      ctx.fillStyle = shade(b.col, 0.82); poly(f.right); ctx.fill();
      ctx.fillStyle = b.col; poly(f.top); ctx.fill();
      ctx.strokeStyle = "rgba(10,20,48,0.3)"; ctx.lineWidth = 0.7;
      poly(f.top); ctx.stroke(); poly(f.right); ctx.stroke(); poly(f.front); ctx.stroke();
    }
    if (wire > 0) {
      var g = faces(b, b.z1);
      ctx.globalAlpha = alpha * wire;
      ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 2.5]);
      poly(g.top); ctx.stroke(); poly(g.right); ctx.stroke(); poly(g.front); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  function footprint(B, T, alpha) {
    var a = clamp((T - (B.t - 0.8)) / 0.3) * (B.ghost ? 1 : 1 - clamp((T - B.t - 1.1) / 0.4));
    if (a <= 0) return;
    ctx.globalAlpha = alpha * a;
    ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 1.5; ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -T * 18;
    poly(quad(B.y0, B.y1)); ctx.stroke();
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    var c = P(XR[0], (B.y0 + B.y1) / 2, 0);
    ctx.font = "600 12px " + FONT;
    ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ff8a3d";
    ctx.fillText(B.ghost ? "next region" : "building", c[0] - 8, c[1]);
  }
  // camera along its recorded path (about 10 m in this clip)
  function camAt(T) {
    var k = ease((T - 0.9) / 6.1) * (LAKE.cam.length - 1);
    var i = Math.min(LAKE.cam.length - 2, Math.floor(k)), f = k - i;
    var a = LAKE.cam[i], b = LAKE.cam[i + 1];
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  }
  var yawRad = LAKE.yaw * Math.PI / 180;          // heading measured from +y toward +x
  var HEAD = [Math.sin(yawRad), Math.cos(yawRad)];
  function along(p, ang, len) {
    var s = Math.sin(ang), c = Math.cos(ang);
    var d = [HEAD[0] * c + HEAD[1] * s, -HEAD[0] * s + HEAD[1] * c];
    return [p[0] + d[0] * len, p[1] + d[1] * len];
  }
  function drawCamera(T, alpha) {
    var p = camAt(T), s = LAKE.cam[0];
    ctx.globalAlpha = alpha * 0.7;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.setLineDash([2, 3]);
    var a = P(s[0], s[1], 0.05), b = P(p[0], p[1], 0.05);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]);
    var cone = ease((T - 6.2) / 1.3);
    var len = 9 + 26 * cone, half = (LAKE.fov / 2) * Math.PI / 180;
    var L = along(p, -half, len), R = along(p, half, len);
    var tip = P(p[0], p[1], 0.06), l = P(L[0], L[1], 0.06), r = P(R[0], R[1], 0.06);
    ctx.globalAlpha = alpha * (0.2 + 0.14 * cone);
    ctx.fillStyle = "#ffffff"; poly([tip, l, r]); ctx.fill();
    ctx.globalAlpha = alpha * (0.5 + 0.4 * cone);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(r[0], r[1]); ctx.stroke();
    var q = P(p[0], p[1], 1.6);
    var pulse = 0.5 + 0.5 * Math.sin(T * 5);
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = "#6f9bff"; ctx.beginPath(); ctx.arc(q[0], q[1], 7 + 4 * pulse, 0, 7); ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, 7); ctx.fill();
    ctx.fillStyle = "#1b4fd8"; ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, 7); ctx.fill();
  }
  function drawIso(T, alpha, zoom, noCam) {
    isoFit();
    ctx.save();
    if (zoom && zoom !== 1) {
      var p = camAt(T), m = P(p[0], p[1], 1.6);
      ctx.translate(m[0], m[1]); ctx.scale(zoom, zoom); ctx.translate(-m[0], -m[1]);
    }
    var a = alpha * G;
    BANDS.forEach(function (B) { if (!B.ghost) drawGround(B, T, a); });
    BANDS.forEach(function (B) { footprint(B, T, a); });
    var p0 = camAt(T), camKey = p0[0] - p0[1], camDone = false;
    for (var i = 0; i < objs.length; i++) {
      if (!camDone && objs[i].key > camKey) { if (!noCam) drawCamera(T, a); camDone = true; }
      drawBox(objs[i], T, a);
    }
    if (!camDone && !noCam) drawCamera(T, a);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ── chapter 4: schematic of how training pairs are made ── */
  var TRACK_COL = { tree: "#5fd38a", person: "#ff8a3d", bench: "#a98bff", ball: "#4fd1ff", dog: "#ffd166" };
  // Draws an abstract outdoor clip into (x, y, w, h) at time tt and returns its objects' 2D boxes.
  function wildFrame(x, y, w, h, tt, variant, alpha) {
    var out = [];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    var skies = [["#9ec3e6", "#e3edf5"], ["#f2c48f", "#f6e2c4"], ["#a9c7d8", "#dfe8ec"], ["#b8d4ea", "#eef3f6"]];
    var grounds = ["#86a565", "#a59a6c", "#7c9a77", "#9aae6e"];
    var sk = skies[variant % 4];
    var g = ctx.createLinearGradient(0, y, 0, y + h * 0.5);
    g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h * 0.5);
    ctx.fillStyle = grounds[variant % 4]; ctx.fillRect(x, y + h * 0.5, w, h * 0.5);
    ctx.fillStyle = "#cdbb95";
    poly([[x + w * 0.42, y + h * 0.5], [x + w * 0.52, y + h * 0.5], [x + w * 0.8, y + h], [x + w * 0.1, y + h]]); ctx.fill();
    function box(kind, id, x0, y0, x1, y1) { out.push({ kind: kind, id: id, b: [x0, y0, x1, y1] }); }
    // tree
    var tx = x + w * (variant % 2 ? 0.8 : 0.17), ty = y + h * 0.52;
    ctx.fillStyle = "#6b4a2e"; ctx.fillRect(tx - w * 0.012, ty - h * 0.14, w * 0.024, h * 0.16);
    ctx.fillStyle = "#4f7d45"; ctx.beginPath(); ctx.arc(tx, ty - h * 0.22, w * 0.08, 0, 7); ctx.fill();
    box("tree", 1, tx - w * 0.08, ty - h * 0.22 - w * 0.08, tx + w * 0.08, ty + h * 0.02);
    // bench
    var bx = x + w * (variant % 2 ? 0.14 : 0.66), by = y + h * 0.66;
    ctx.fillStyle = "#8a6544"; ctx.fillRect(bx, by, w * 0.15, h * 0.035); ctx.fillRect(bx, by - h * 0.06, w * 0.15, h * 0.025);
    ctx.fillRect(bx + w * 0.01, by, w * 0.012, h * 0.06); ctx.fillRect(bx + w * 0.128, by, w * 0.012, h * 0.06);
    box("bench", 3, bx, by - h * 0.06, bx + w * 0.15, by + h * 0.06);
    // walking person
    var ph = (tt * 0.11 + variant * 0.3) % 1;
    var px = x + w * (0.28 + 0.34 * ph), py = y + h * 0.5, step = Math.sin(tt * 7) * w * 0.008;
    ctx.fillStyle = "#3b4a6b"; ctx.fillRect(px - w * 0.012 + step, py + h * 0.17, w * 0.01, h * 0.12); ctx.fillRect(px + w * 0.002 - step, py + h * 0.17, w * 0.01, h * 0.12);
    ctx.fillStyle = "#c0513f"; rrect(px - w * 0.02, py + h * 0.03, w * 0.04, h * 0.16, w * 0.01); ctx.fill();
    ctx.fillStyle = "#e3b48f"; ctx.beginPath(); ctx.arc(px, py - h * 0.005, w * 0.016, 0, 7); ctx.fill();
    box("person", 2, px - w * 0.025, py - h * 0.04, px + w * 0.025, py + h * 0.3);
    // bouncing ball, or a dog in some clips
    if (variant % 2 === 0) {
      var bp = (tt * 0.16 + 0.2) % 1, bxx = x + w * (0.82 - 0.4 * bp), byy = y + h * (0.84 - 0.16 * Math.abs(Math.sin(tt * 4.2)));
      ctx.fillStyle = "#e9c84a"; ctx.beginPath(); ctx.arc(bxx, byy, w * 0.02, 0, 7); ctx.fill();
      box("ball", 4, bxx - w * 0.022, byy - w * 0.022, bxx + w * 0.022, byy + w * 0.022);
    } else {
      var dp = (tt * 0.14) % 1, dx = x + w * (0.7 - 0.3 * dp), dy = y + h * 0.8;
      ctx.fillStyle = "#c9a26a"; rrect(dx - w * 0.04, dy - h * 0.06, w * 0.08, h * 0.05, 4); ctx.fill();
      ctx.beginPath(); ctx.arc(dx - w * 0.045, dy - h * 0.07, w * 0.018, 0, 7); ctx.fill();
      ctx.fillRect(dx - w * 0.03, dy - h * 0.015, w * 0.01, h * 0.05); ctx.fillRect(dx + w * 0.02, dy - h * 0.015, w * 0.01, h * 0.05);
      box("dog", 4, dx - w * 0.065, dy - h * 0.1, dx + w * 0.04, dy + h * 0.035);
    }
    ctx.restore();
    return out;
  }
  function drawTrackBoxes(list, show, alpha, tags) {
    list.forEach(function (o, i) {
      var a = alpha * (show ? show(i) : 1);
      if (a <= 0) return;
      var b = o.b, col = TRACK_COL[o.kind];
      ctx.save();
      ctx.globalAlpha = a * G;
      ctx.strokeStyle = col; ctx.lineWidth = 1.8;
      ctx.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
      if (tags) {
        var s = o.kind + " #" + o.id;
        ctx.font = "600 10.5px " + FONT;
        var tw = ctx.measureText(s).width + 8;
        ctx.fillStyle = col; ctx.fillRect(b[0] - 0.9, b[1] - 15, tw, 15);
        ctx.fillStyle = "#0a1430"; ctx.textBaseline = "middle"; ctx.fillText(s, b[0] + 3, b[1] - 7);
      }
      ctx.restore();
    });
  }
  function arrow(x0, y0, x1, y1, k, col) {
    if (k <= 0) return;
    var x = lerp(x0, x1, k), y = lerp(y0, y1, k);
    ctx.save(); ctx.globalAlpha = G;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
    if (k > 0.85) {
      var ang = Math.atan2(y1 - y0, x1 - x0);
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x - 9 * Math.cos(ang - 0.45), y - 9 * Math.sin(ang - 0.45));
      ctx.lineTo(x - 9 * Math.cos(ang + 0.45), y - 9 * Math.sin(ang + 0.45));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  var trail = [];
  function drawTrain(l, r) {
    var pad = Math.max(14, r.w * 0.035);
    // film strip of in-the-wild clips
    var sh = r.h * 0.19, fw = sh * 1.5, fy = r.y + r.h * 0.155;
    var stripA = ease(l / 0.5);
    ctx.save(); ctx.globalAlpha = stripA * G;
    ctx.fillStyle = "#1a2442"; ctx.fillRect(r.x, fy - 12, r.w, sh + 24);
    ctx.fillStyle = "#0a1430";
    var off = (l * 40) % 22;
    for (var hx = r.x - off; hx < r.x + r.w; hx += 22) { ctx.fillRect(hx + 6, fy - 9, 9, 6); ctx.fillRect(hx + 6, fy + sh + 3, 9, 6); }
    ctx.restore();
    label("In-the-wild videos", r.x + pad, fy - 24, "#8fa3c7", "left", 12);
    var shift = (l * 55) % (fw + 10);
    var pick = -1;
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, fy, r.w, sh); ctx.clip();
    for (var i = -1; i < r.w / (fw + 10) + 2; i++) {
      var fx = r.x + i * (fw + 10) - shift + 6;
      var variant = ((i + Math.floor((l * 55) / (fw + 10))) % 4 + 4) % 4;
      wildFrame(fx, fy, fw, sh, l + i * 1.7, variant, stripA * G);
    }
    ctx.restore();

    // lower row: video | 2D box tracks | video model
    var lw = (r.w - 2 * pad) * 0.33, lh = lw * VH / VW, ly = r.y + r.h * 0.525;
    var c1 = { x: r.x + pad, y: ly, w: lw, h: lh };
    var c2 = { x: c1.x + lw + (r.w - 2 * pad) * 0.06, y: ly, w: lw, h: lh };
    var c3x = c2.x + lw + (r.w - 2 * pad) * 0.07, c3w = r.x + r.w - pad - c3x;

    // one clip drops out of the strip into the first panel
    var drop = ease((l - 0.6) / 0.8);
    if (drop > 0) {
      var sx = r.x + r.w * 0.5 - fw / 2;
      var f = { x: lerp(sx, c1.x, drop), y: lerp(fy, c1.y, drop), w: lerp(fw, c1.w, drop), h: lerp(sh, c1.h, drop) };
      var st = Math.max(0, l - 0.6);
      var objsNow = wildFrame(f.x, f.y, f.w, f.h, st, 0, G);
      ctx.save(); ctx.globalAlpha = G; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1;
      ctx.strokeRect(f.x, f.y, f.w, f.h); ctx.restore();
      if (drop >= 1) {
        label("Video", c1.x, c1.y - 12, "#ffffff", "left", 12.5, 700);
        // the tracker sweeps once, then boxes lock on one by one and follow the objects
        var sweep = (l - 1.5) / 0.8;
        if (sweep > 0 && sweep < 1) {
          var xx = c1.x + c1.w * sweep;
          var gr = ctx.createLinearGradient(xx - 30, 0, xx, 0);
          gr.addColorStop(0, "rgba(255,138,61,0)"); gr.addColorStop(1, "rgba(255,138,61,0.45)");
          ctx.save(); ctx.globalAlpha = G; ctx.fillStyle = gr; ctx.fillRect(xx - 30, c1.y, 30, c1.h);
          ctx.fillStyle = "#ff8a3d"; ctx.fillRect(xx - 1, c1.y, 2, c1.h); ctx.restore();
          label("tracking", xx + 6, c1.y + 12, "#ff8a3d", "left", 11);
        }
        var showAt = function (i) {
          var o = objsNow[i], cx = (o.b[0] + o.b[2]) / 2;
          var tSeen = 1.5 + 0.8 * clamp((cx - c1.x) / c1.w);
          return ease((l - tSeen) / 0.2);
        };
        drawTrackBoxes(objsNow, showAt, 1, true);

        // the box tracks are lifted out as the conditioning half of the pair
        var lift = ease((l - 2.9) / 0.8);
        if (lift > 0) {
          ctx.save(); ctx.globalAlpha = lift * G;
          ctx.fillStyle = "#000"; ctx.fillRect(c2.x, c2.y, c2.w, c2.h);
          ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.strokeRect(c2.x, c2.y, c2.w, c2.h);
          ctx.restore();
          var dx = (c2.x - c1.x);
          var moved = objsNow.map(function (o) {
            var k = lift;
            return { kind: o.kind, id: o.id, b: [o.b[0] + dx * k, o.b[1], o.b[2] + dx * k, o.b[3]] };
          });
          // short trails show these are tracks over time
          if (lift >= 1) {
            trail.push(moved.map(function (o) { return [(o.b[0] + o.b[2]) / 2, o.b[3], o.kind]; }));
            if (trail.length > 40) trail.shift();
            trail.forEach(function (fr, j) {
              fr.forEach(function (p) {
                ctx.save(); ctx.globalAlpha = G * 0.5 * (j / trail.length);
                ctx.fillStyle = TRACK_COL[p[2]]; ctx.fillRect(p[0] - 1, p[1] - 1, 2, 2); ctx.restore();
              });
            });
          } else trail = [];
          drawTrackBoxes(moved, null, 1, lift < 1);
          label("2D box tracks", c2.x, c2.y - 12, "#ffffff", "left", 12.5, 700);
        }
      }
    }
    if (l < 2.9) trail = [];

    // pair → video model
    var k = ease((l - 3.9) / 0.6);
    var midY = ly + lh / 2;
    if (k > 0) {
      ctx.save(); ctx.globalAlpha = k * G;
      ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(c1.x, ly + lh + 12); ctx.lineTo(c1.x, ly + lh + 18); ctx.lineTo(c2.x + c2.w, ly + lh + 18); ctx.lineTo(c2.x + c2.w, ly + lh + 12); ctx.stroke();
      ctx.restore();
      var gk = G; G = gk * k;
      label("one training pair", (c1.x + c2.x + c2.w) / 2, ly + lh + 32, "#8fa3c7", "center", 12);
      G = gk;
      arrow(c2.x + c2.w + 4, midY, c3x - 4, midY, ease((l - 4.0) / 0.5), "#ffffff");
      var mk = ease((l - 4.3) / 0.5);
      if (mk > 0) {
        var mh = lh * 0.78, my = midY - mh / 2;
        ctx.save(); ctx.globalAlpha = mk * G;
        ctx.shadowColor = "rgba(111,155,255,0.7)"; ctx.shadowBlur = 18 * (0.6 + 0.4 * Math.sin(l * 4));
        ctx.fillStyle = "#1b4fd8"; rrect(c3x, my, c3w, mh, 10); ctx.fill();
        ctx.restore();
        var gm = G; G = gm * mk;
        label("Box-conditioned", c3x + c3w / 2, midY - 9, "#ffffff", "center", 12.5, 700);
        label("video model", c3x + c3w / 2, midY + 9, "#ffffff", "center", 12.5, 700);
        G = gm;
      }
    }
    // no 3D anywhere in this path
    var nk = ease((l - 5.0) / 0.5);
    if (nk > 0) {
      var bx = c3x + c3w / 2, by = ly + lh + 30;
      var gn = G; G = gn * nk;
      ctx.save(); ctx.globalAlpha = G;
      ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 1.5;
      rrect(bx - 18, by - 12, 36, 24, 4); ctx.stroke();
      ctx.restore();
      label("3D", bx, by, "#ff8a3d", "center", 13, 700);
      ctx.save(); ctx.globalAlpha = G; ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx - 22, by + 14); ctx.lineTo(bx + 22, by - 14); ctx.stroke(); ctx.restore();
      label("no 3D annotation", bx, by + 26, "#ffb27f", "center", 11.5);
      G = gn;
    }
  }

  /* ── chapter renderers ── */

  function bigCard(lines, l, dur, r, accentLast, t0) {
    var S = r.w / 600, fs = Math.max(22, 40 * S);
    ctx.save(); ctx.font = "800 " + fs.toFixed(1) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var wmax = 0; lines.forEach(function (ln) { wmax = Math.max(wmax, ctx.measureText(ln).width); });
    if (wmax > r.w * 0.95) { fs *= r.w * 0.95 / wmax; ctx.font = "800 " + fs.toFixed(1) + "px " + FONT; }
    var lh = fs * 1.16;
    var y0 = r.y + r.h / 2 - (lines.length - 1) * lh / 2;
    lines.forEach(function (line, i) {
      var a = ease((l - (t0 || 0.15) - 0.3 * i) / 0.45) * ease((dur - l) / 0.3);
      ctx.globalAlpha = a * G; ctx.fillStyle = accentLast === "all" || (accentLast && i === lines.length - 1) ? "#ff8a3d" : "#ffffff";
      ctx.fillText(line, r.x + r.w / 2, y0 + i * lh + (1 - a) * 8 * S);
    });
    ctx.restore();
  }
  function richCard(lines, l, dur, r) {
    var S = r.w / 600, fs = Math.max(22, 40 * S);
    ctx.save(); ctx.textBaseline = "middle"; ctx.textAlign = "left";
    ctx.font = "800 " + fs.toFixed(1) + "px " + FONT;
    var wmax = 0; lines.forEach(function (ln) { var w = 0; ln.forEach(function (sg) { w += ctx.measureText(sg[0]).width; }); wmax = Math.max(wmax, w); });
    if (wmax > r.w * 0.95) { fs *= r.w * 0.95 / wmax; ctx.font = "800 " + fs.toFixed(1) + "px " + FONT; }
    var lh = fs * 1.16, y0 = r.y + r.h / 2 - (lines.length - 1) * lh / 2;
    lines.forEach(function (ln, i) {
      var a = ease((l - 0.15 - 0.3 * i) / 0.45) * ease((dur - l) / 0.3), w = 0;
      ln.forEach(function (sg) { w += ctx.measureText(sg[0]).width; });
      var x = r.x + r.w / 2 - w / 2, y = y0 + i * lh + (1 - a) * 8 * S;
      ctx.globalAlpha = a * G;
      ln.forEach(function (sg) { ctx.fillStyle = sg[1] ? "#ff8a3d" : "#ffffff"; ctx.fillText(sg[0], x, y); x += ctx.measureText(sg[0]).width; });
    });
    ctx.restore();
  }
  function titleCard(l, r) {
      var S = r.w / 600, a = ease((l - 0.2) / 0.6), cx = r.x + r.w / 2, cy = r.y + r.h * 0.42;
      ctx.save(); ctx.globalAlpha = a * G;
      var m = Math.max(44, 62 * S), mx = cx - m / 2, my = cy - m * 0.95, u = m / 48;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(mx + 13 * u, my + 9 * u); ctx.lineTo(mx + 20 * u, my + 9 * u); ctx.lineTo(mx + 20 * u, my + 35 * u);
      ctx.quadraticCurveTo(mx + 20 * u, my + 42 * u, mx + 13 * u, my + 42 * u); ctx.lineTo(mx + 5 * u, my + 42 * u); ctx.lineTo(mx + 5 * u, my + 35.5 * u);
      ctx.lineTo(mx + 13 * u, my + 35.5 * u); ctx.closePath(); ctx.fill();
      ctx.fillRect(mx + 23.5 * u, my + 18 * u, 7 * u, 24 * u);
      ctx.beginPath(); ctx.moveTo(mx + 33 * u, my + 9 * u); ctx.lineTo(mx + 46 * u, my + 9 * u); ctx.lineTo(mx + 46 * u, my + 15.5 * u); ctx.lineTo(mx + 42.8 * u, my + 15.5 * u);
      ctx.lineTo(mx + 42.8 * u, my + 42 * u); ctx.lineTo(mx + 36.2 * u, my + 42 * u); ctx.lineTo(mx + 36.2 * u, my + 15.5 * u); ctx.lineTo(mx + 33 * u, my + 15.5 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff8a3d"; ctx.fillRect(mx + 23.5 * u, my + 8 * u, 7 * u, 7 * u);
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
      ctx.font = "800 " + Math.max(24, 40 * S).toFixed(1) + "px " + FONT;
      ctx.fillText("Just-in-Time Worlds", cx, cy + Math.max(26, 36 * S));
      ctx.globalAlpha = ease((l - 0.9) / 0.6) * G;
      ctx.fillStyle = "#c3cee4"; ctx.font = "600 " + Math.max(14, 17 * S).toFixed(1) + "px " + FONT;
      ctx.fillText("An agentic world model that grows where you go.", cx, cy + Math.max(56, 76 * S));
      ctx.restore();
  }
  function groupCard(groups, l, dur, r) {
    // several blocks of lines, each with its own size and colour, all on screen together
    var S = r.w / 600, fs = Math.max(22, 40 * S), fit = 1;
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    groups.forEach(function (g) {
      ctx.font = "800 " + (fs * g.scale).toFixed(1) + "px " + FONT;
      g.lines.forEach(function (ln) { fit = Math.min(fit, r.w * 0.92 / ctx.measureText(ln).width); });
    });
    fs *= Math.min(1, fit);
    var rows = [], y = 0, gap = fs * 0.75;
    groups.forEach(function (g, gi) {
      if (gi) y += gap;
      g.lines.forEach(function (ln) { var h = fs * g.scale * 1.18; rows.push({ t: ln, g: g, y: y + h / 2 }); y += h; });
    });
    var y0 = r.y + r.h / 2 - y / 2;
    rows.forEach(function (row, i) {
      var a = ease((l - 0.15 - 0.25 * i) / 0.45) * ease((dur - l) / 0.3);
      ctx.globalAlpha = a * G; ctx.fillStyle = row.g.color;
      ctx.font = "800 " + (fs * row.g.scale).toFixed(1) + "px " + FONT;
      ctx.fillText(row.t, r.x + r.w / 2, y0 + row.y + (1 - a) * 8 * S);
    });
    ctx.restore();
  }
  /* outlook: text on one side, a small animation on the other (stacked on narrow screens) */
  function sideCard(k, l, dur, r) {
    var narrow = true, pad = r.w * 0.06, S = r.w / 600;   // text above, animation below
    var T = narrow ? { x: r.x + pad, y: r.y + r.h * 0.04, w: r.w - 2 * pad, h: r.h * 0.44 } : { x: r.x + pad, y: r.y, w: r.w * 0.42, h: r.h };
    var A = narrow ? { x: r.x + pad, y: r.y + r.h * 0.5, w: r.w - 2 * pad, h: r.h * 0.46 } : { x: r.x + r.w * 0.52, y: r.y + r.h * 0.16, w: r.w * 0.42, h: r.h * 0.68 };
    var fs = Math.max(16, 30 * S);
    ctx.save(); ctx.font = "800 " + fs.toFixed(1) + "px " + FONT;
    var wmax = 0; k.lines.forEach(function (ln) { wmax = Math.max(wmax, ctx.measureText(ln).width); });
    if (wmax > T.w) { fs *= T.w / wmax; ctx.font = "800 " + fs.toFixed(1) + "px " + FONT; }
    var lh = fs * 1.2, y0 = T.y + T.h / 2 - (k.lines.length - 1) * lh / 2;
    ctx.textAlign = narrow ? "center" : "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
    k.lines.forEach(function (ln, i) {
      var a = ease((l - 0.15 - 0.2 * i) / 0.45) * ease((dur - l) / 0.3);
      ctx.globalAlpha = a * G; ctx.fillStyle = (k.accentFirst && i === 0) ? "#ff8a3d" : "#ffffff";
      ctx.fillText(ln, narrow ? T.x + T.w / 2 : T.x, y0 + i * lh + (1 - a) * 6 * S);
    });
    ctx.restore();
    var fa = ease((l - 0.3) / 0.5) * ease((dur - l) / 0.3);
    ANIM[k.anim](l, dur, A, fa, S);
  }
  function isoCube(x, y, z, w, dd, h, col, a, outline) {
    // visible faces for this view: the one at the smallest y, the one at the largest x, and the top
    var A0 = P(x, y, z), B0 = P(x + w, y, z), C0 = P(x + w, y + dd, z);
    var A1 = P(x, y, z + h), B1 = P(x + w, y, z + h), C1 = P(x + w, y + dd, z + h), D1 = P(x, y + dd, z + h);
    ctx.save(); ctx.globalAlpha = a;
    poly([A0, B0, B1, A1]); ctx.fillStyle = shade(col, 0.78); ctx.fill();
    poly([B0, C0, C1, B1]); ctx.fillStyle = shade(col, 0.62); ctx.fill();
    poly([A1, B1, C1, D1]); ctx.fillStyle = col; ctx.fill();
    if (outline) {
      ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 1.4 / Math.max(0.2, ctx.getTransform().a / (window.devicePixelRatio || 1));
      poly([A0, B0, C0, C1, D1, A1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(A1[0], A1[1]); ctx.lineTo(B1[0], B1[1]); ctx.lineTo(C1[0], C1[1]); ctx.moveTo(B1[0], B1[1]); ctx.lineTo(B0[0], B0[1]); ctx.stroke();
    }
    ctx.restore();
  }
  var ANIM = {
    // two parts get better, and the whole follows
    grow: function (l, dur, A, fa, S) {
      var rows = [["Coding agent", "#6f9bff", 0], ["Video model", "#6f9bff", 0.25], ["JiT-World", "#ff8a3d", 0.7]];
      var fsl = Math.max(11, 15 * S), bh = Math.max(7, 11 * S), gap = A.h / 3;
      ctx.save(); ctx.globalAlpha = fa * G; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
      rows.forEach(function (row, i) {
        var y = A.y + gap * (i + 0.5) + (i === 2 ? gap * 0.12 : -gap * 0.05);
        var f = 0.28 + 0.62 * ease((l - 0.8 - row[2]) / (dur - 2.4));
        ctx.font = (i === 2 ? "800 " : "600 ") + fsl.toFixed(1) + "px " + FONT;
        ctx.fillStyle = i === 2 ? "#ffffff" : "#c3cee4";
        ctx.fillText(row[0], A.x, y - bh * 0.9);
        rrect(A.x, y, A.w, bh, bh / 2); ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fill();
        rrect(A.x, y, A.w * f, bh, bh / 2); ctx.fillStyle = row[1]; ctx.fill();
        if (i === 1) { ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(A.x, y + gap * 0.42, A.w, 1); }
      });
      ctx.restore();
    },
    // a small village of its own: ground tiles appear ahead of the player, NPCs greet, the player changes the scene
    games: function (l, dur, A, fa, S) {
      var al = fa * G, k = A.h / 19, px = A.x + A.w / 2, py = A.y + A.h * 0.58;
      // route: walk, stop to chop the tree and build, then walk on
      var pX = 0, pY = l < 4.0 ? -3 + 15 * l / 4.0 : l < 6.3 ? 12 : 12 + 10 * clamp((l - 6.3) / 2.2);
      var moving = l < 4.0 || l > 6.3;
      function Q(x, y, z) { var dx = x - pX, dy = y - pY; return [px + (dx + dy) * 0.866 * k, py + (dx - dy) * 0.5 * k - z * k]; }
      function cube(x, y, z, w, dd, h, col, a, outline) {
        if (a <= 0) return;
        var A0 = Q(x, y, z), B0 = Q(x + w, y, z), C0 = Q(x + w, y + dd, z);
        var A1 = Q(x, y, z + h), B1 = Q(x + w, y, z + h), C1 = Q(x + w, y + dd, z + h), D1 = Q(x, y + dd, z + h);
        ctx.globalAlpha = a;
        poly([A0, B0, B1, A1]); ctx.fillStyle = shade(col, 0.8); ctx.fill();
        poly([B0, C0, C1, B1]); ctx.fillStyle = shade(col, 0.64); ctx.fill();
        poly([A1, B1, C1, D1]); ctx.fillStyle = col; ctx.fill();
        if (outline) { ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 1.5; poly([A0, B0, C0, C1, D1, A1]); ctx.stroke(); }
      }
      function seen(y) { return clamp((pY + 14 - y) / 3); }
      function win(t0, t1) { return ease((l - t0) / 0.2) * ease((t1 - l) / 0.25); }
      ctx.save();
      ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
      // ground: 4 m tiles that rise into place just ahead of the player
      var tiles = [];
      for (var tx = -18; tx < 18; tx += 4) for (var ty = -20; ty < 48; ty += 4) tiles.push([tx, ty]);
      tiles.sort(function (u, v) { return (u[0] - u[1]) - (v[0] - v[1]); });
      tiles.forEach(function (t) {
        var a = seen(t[1]); if (a <= 0) return;
        var path = t[0] === -2, pond = t[0] >= 6 && t[1] >= 24 && t[1] < 32;
        var col = path ? "#dcc596" : pond ? "#5aa9d6" : (((t[0] + t[1]) / 4) % 2 ? "#86c65f" : "#7aba55");
        if (pond) col = shade(col, 0.95 + 0.05 * Math.sin(l * 3 + t[0] + t[1]));
        cube(t[0], t[1], -0.6 - (1 - easeOut(a)) * 4, 4, 4, 0.6, col, al * a, false);
      });
      // things in the world, drawn back to front
      var objs = [];
      function add(x, y, fn) { objs.push({ key: x - y, fn: fn }); }
      [[-9, 1, 1.0], [9, 6, 1.2], [-12, 17, 1.1], [12, 11, 0.9], [-8, 27, 1.2], [-13, 6, 0.8], [13, 21, 1.0]].forEach(function (b) {
        add(b[0], b[1], function () { var a = al * seen(b[1]); cube(b[0] - b[2] / 2, b[1] - b[2] / 2, 0, b[2], b[2], b[2] * 0.8, "#4f9e48", a, false); });
      });
      [[-5.5, -1], [7.5, 19], [-11, 10], [10, 0]].forEach(function (r) {
        add(r[0], r[1], function () { cube(r[0] - 0.4, r[1] - 0.3, 0, 0.8, 0.6, 0.45, "#a7adb8", al * seen(r[1]), false); });
      });
      [[3, 1, "#ff6b8a"], [-3.6, 5, "#ffd166"], [4.2, 9, "#a98bff"], [-3.4, 18, "#ff6b8a"], [3.4, 22, "#ffd166"], [-9, 22, "#a98bff"], [7, 14, "#ff6b8a"]].forEach(function (f) {
        add(f[0], f[1], function () { cube(f[0] - 0.18, f[1] - 0.18, 0, 0.36, 0.36, 0.36, f[2], al * seen(f[1]), false); });
      });
      function person(x, y, col, hop, a) {
        add(x, y, function () {
          cube(x - 0.45, y - 0.45, hop, 0.9, 0.9, 1.3, col, a, false);
          cube(x - 0.33, y - 0.33, 1.3 + hop, 0.66, 0.66, 0.56, "#f2c9a0", a, false);
        });
      }
      var says = [], acts = [];
      // NPC 1 says hi; a dog runs circles around them
      var hop1 = (l > 0.9 && l < 1.9) ? Math.abs(Math.sin(l * 9)) * 0.35 : 0;
      person(5, 3, "#a98bff", hop1, al * seen(3));
      var dg = [5 + 1.9 * Math.cos(l * 2.6), 3 + 1.9 * Math.sin(l * 2.6)];
      add(dg[0], dg[1], function () { cube(dg[0] - 0.45, dg[1] - 0.25, Math.abs(Math.sin(l * 10)) * 0.12, 0.9, 0.5, 0.5, "#9a6b3f", al * seen(3), false); cube(dg[0] + 0.25, dg[1] - 0.2, 0.4, 0.35, 0.4, 0.35, "#9a6b3f", al * seen(3), false); });
      if (win(0.8, 2.2) > 0) says.push([5, 3, 2.3 + hop1, "Hi!", win(0.8, 2.2)]);
      // the player pushes a crate off the path
      var cx = 3.6 * easeOut((l - 2.2) / 0.8);
      add(cx, 8, function () { cube(cx - 0.65, 8 - 0.65, 0, 1.3, 1.3, 1.3, "#b07a45", al * seen(8), l > 2.1 && l < 3.0); });
      if (win(2.0, 3.3) > 0) acts.push(["Push the crate", win(2.0, 3.3)]);
      // NPC 2 walks over to welcome the player
      var w2 = ease((l - 3.2) / 1.6), n2 = [lerp(10, 4.8, w2), lerp(17, 14.6, w2)];
      var hop2 = (l > 4.6 && l < 5.4) ? Math.abs(Math.sin(l * 9)) * 0.3 : Math.abs(Math.sin(l * 8)) * 0.12 * (w2 > 0 && w2 < 1 ? 1 : 0);
      person(n2[0], n2[1], "#4fd1ff", hop2, al * seen(17));
      if (win(4.3, 5.7) > 0) says.push([n2[0], n2[1], 2.3 + hop2, "Hey, welcome!", win(4.3, 5.7)]);
      // the player chops down a tree, then builds a house on the same spot
      var T0 = [-4.6, 13], chop = easeOut((l - 3.9) / 0.7), bld = easeOut((l - 5.0) / 1.1);
      var shake = (l > 3.5 && l < 3.9) ? Math.sin(l * 70) * 0.12 : 0;
      add(T0[0], T0[1], function () {
        var a = al * seen(T0[1]);
        if (chop < 1) {
          cube(T0[0] - 0.25 + shake, T0[1] - 0.25, 0, 0.5, 0.5, 1.6 * (1 - 0.75 * chop), "#7a5230", a, false);
          cube(T0[0] - 1.2 + shake - 2.2 * chop, T0[1] - 1.2, 1.6 * (1 - chop), 2.4, 2.4, 2.2, "#3f9b4f", a * (1 - chop), false);
        }
        if (chop > 0.4 && bld < 1) cube(T0[0] + 1.0, T0[1] - 1.6, 0, 2.2, 0.5, 0.5, "#8a5a32", a * ease((chop - 0.4) / 0.3) * (1 - bld), false);
        if (bld > 0) {
          cube(T0[0] - 1.6, T0[1] - 1.5, 0, 3.2, 3.0, 2.0 * bld, "#ecd6a8", a, bld < 1);
          if (bld > 0.5) cube(T0[0] - 1.95, T0[1] - 1.85, 2.0 * bld, 3.9, 3.7, 0.8 * ease((bld - 0.5) / 0.5), "#c0503a", a, bld < 1);
          if (bld > 0.8) cube(T0[0] - 0.4, T0[1] - 1.58, 0, 0.8, 0.1, 1.2, "#6b4428", a * ease((bld - 0.8) / 0.2), false);
        }
      });
      if (win(3.5, 4.8) > 0) acts.push(["Chop the tree", win(3.5, 4.8)]);
      if (win(5.0, 6.3) > 0) acts.push(["Build a house", win(5.0, 6.3)]);
      // NPC 3, in front of the new house
      var hop3 = (l > 6.2 && l < 7.2) ? Math.abs(Math.sin(l * 9)) * 0.35 : 0;
      person(-8.4, 10.2, "#ffd166", hop3, al * seen(10.2));
      if (win(6.1, 7.7) > 0) says.push([-8.4, 10.2, 2.3 + hop3, "Nice house!", win(6.1, 7.7)]);
      // the player: a little figure with a marker above the head
      var bob = moving ? Math.abs(Math.sin(l * 9)) * 0.16 : 0;
      add(pX + 0.01, pY, function () {
        cube(pX - 0.45, pY - 0.45, bob, 0.9, 0.9, 1.3, "#ffffff", al, false);
        cube(pX - 0.33, pY - 0.33, 1.3 + bob, 0.66, 0.66, 0.56, "#f2c9a0", al, false);
        var m = Q(pX, pY, 2.7 + bob + 0.12 * Math.sin(l * 5)), u = k / 22;
        ctx.globalAlpha = al; ctx.fillStyle = "#ff8a3d";
        ctx.beginPath(); ctx.moveTo(m[0] - 6 * u, m[1] - 8 * u); ctx.lineTo(m[0] + 6 * u, m[1] - 8 * u); ctx.lineTo(m[0], m[1]); ctx.closePath(); ctx.fill();
      });
      objs.sort(function (u, v) { return u.key - v.key; });
      objs.forEach(function (o) { o.fn(); });
      ctx.restore();
      // speech bubbles and the player's actions, on top
      var fsb = Math.max(11, 14 * S);
      ctx.save(); ctx.font = "700 " + fsb.toFixed(1) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      says.forEach(function (q) {
        var at = Q(q[0], q[1], q[2]), tw = ctx.measureText(q[3]).width, bw = tw + fsb * 1.2, bh = fsb * 1.8;
        var cx2 = Math.max(A.x + bw / 2, Math.min(A.x + A.w - bw / 2, at[0])), cy = at[1] - bh / 2 - fsb * 0.6;
        ctx.globalAlpha = fa * G * q[4];
        rrect(cx2 - bw / 2, cy - bh / 2, bw, bh, fsb * 0.5); ctx.fillStyle = "#ffffff"; ctx.fill();
        ctx.beginPath(); ctx.moveTo(at[0] - fsb * 0.35, cy + bh / 2 - 1); ctx.lineTo(at[0], cy + bh / 2 + fsb * 0.55); ctx.lineTo(at[0] + fsb * 0.35, cy + bh / 2 - 1); ctx.fill();
        ctx.fillStyle = "#0b1531"; ctx.fillText(q[3], cx2, cy + 1);
      });
      acts.forEach(function (q) {
        var tw = ctx.measureText(q[0]).width, bw = tw + fsb * 1.2, bh = fsb * 1.8, cy = py + fsb * 2.2;
        ctx.globalAlpha = fa * G * q[1];
        rrect(px - bw / 2, cy - bh / 2, bw, bh, bh / 2); ctx.fillStyle = "#ff8a3d"; ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.fillText(q[0], px, cy + 1);
      });
      ctx.restore();
    }
  };
  var DRAW = {
    goal: function (l, c, r) {
      // three title cards: what came before, what we want, what this is
      var cards = [[0, 3.8, ["Until now, agent-built worlds", "were pre-defined."], false],
                   [3.8, 5.0, [[["We propose the first agentic world model", 0]], [["that rapidly generates ", 0], ["stateful,", 1]],
                               [["open-ended", 1], [" worlds as you explore.", 0]]], "rich"]];
      if (l >= 8.8) titleCard(l - 8.8, r);
      cards.forEach(function (cd) { if (l >= cd[0] && l < cd[0] + cd[1]) (cd[3] === "rich" ? richCard : bigCard)(cd[2], l - cd[0], cd[1], r, cd[3]); });
      setTag("");
    },
    end: function (l, c, r) { titleCard(l, r); setTag(""); },
    build: function (l) {
      drawIso(l, 1, 1);
      setTag("3D box world, written by agents");
    },
    project: function (l, c, r) {
      var v = video("lake");
      var k = ease(l / 1.1);
      var worldA = k * (1 - ease((l - 3.0) / 1.2));
      layer(v, "world", r, worldA);
      if (k < 1) drawIso(8, 1 - k, 1 + 2.4 * k * k);
      var boxA = ease((l - 1.4) / 1.0);
      layer(v, "boxes", r, boxA, "screen");
      setTag(l < 2.8 ? "3D box world" : "2D boxes");
    },
    render: function (l, c, r) {
      var v = video("lake");
      var p = ease((l - 0.5) / 2.6);
      // 2D boxes only where the scan line has not passed yet, so none show through later fades
      if (p < 1) {
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x + r.w * p, r.y, r.w * (1 - p), r.h); ctx.clip();
        layer(v, "boxes", r, 1);
        ctx.restore();
      }
      if (p > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x, r.y, r.w * p, r.h); ctx.clip();
        layer(v, "gen", r, 1);
        ctx.restore();
      }
      if (p > 0 && p < 1) {
        var x = r.x + r.w * p;
        var g = ctx.createLinearGradient(x - 40, 0, x + 6, 0);
        g.addColorStop(0, "rgba(111,155,255,0)"); g.addColorStop(1, "rgba(111,155,255,0.55)");
        ctx.save(); ctx.globalAlpha = G;
        ctx.fillStyle = g; ctx.fillRect(x - 40, r.y, 46, r.h);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 1, r.y, 2, r.h);
        ctx.restore();
      }
      setTag(p < 0.02 ? "2D boxes" : p < 1 ? "2D boxes → generated video" : "Generated video");
    },
    learn: function (l, c, r) {
      drawTrain(l, r);
      setTag("Schematic: how training pairs are made");
    },
    interact: function (l, c, r, cl) {
      var k = cl.item, v = video(k.clip), ll = cl.local;
      var g0 = G; G *= ease(ll / 0.35) * ease((k.dur - ll) / 0.35);
      layer(v, "gen", r, 1);
      var a = ease((ll - 0.4) / 0.5);
      if (a > 0) {
        var w = Math.round(r.w * 0.28), h = Math.round(w * VH / VW), m = Math.max(8, r.w * 0.018);
        var pr = { x: r.x + r.w - w - m, y: r.y + m, w: w, h: h };
        ctx.save(); ctx.globalAlpha = a * G;
        ctx.fillStyle = "rgba(8,16,36,0.9)"; ctx.fillRect(pr.x - 2, pr.y - 2, w + 4, h + 22);
        ctx.restore();
        layer(v, "world", pr, a);
        var g1 = G; G *= a; label("3D box world", pr.x + 6, pr.y + h + 10, "#dfe7f7"); G = g1;
      }
      // caption chip
      ctx.save(); ctx.globalAlpha = G;
      ctx.font = "700 15px " + FONT;
      var tw = ctx.measureText(k.title).width;
      ctx.fillStyle = "rgba(8,16,36,0.78)"; ctx.fillRect(r.x + 12, r.y + r.h - 48, tw + 54, 34);
      ctx.restore();
      label((cl.idx + 1) + "/" + c.cases.length, r.x + 24, r.y + r.h - 31, "#ff8a3d", "left", 12, 700);
      label(k.title, r.x + 52, r.y + r.h - 31, "#ffffff", "left", 15, 700);
      G = g0;
      setTag("");
    },
    persist: function (l, c, r, cl) {
      var k = cl.item, v = video(k.clip), NPC_PHASES = k.phases;
      var gc = G; G *= ease(cl.local / 0.35) * ease((k.dur - cl.local) / 0.35);
      layer(v, "gen", r, 1);
      var vt = v && v.readyState >= 1 ? v.currentTime : 0;
      // phase bar along the bottom of the clip
      var by = r.y + r.h - 30, bx = r.x + 12, bw = r.w - 24, total = NPC_PHASES[2][1];
      ctx.save(); ctx.globalAlpha = G;
      ctx.fillStyle = "rgba(8,16,36,0.78)"; ctx.fillRect(bx, by - 18, bw, 36);
      ctx.restore();
      NPC_PHASES.forEach(function (ph, i) {
        var x0 = bx + 8 + (bw - 16) * ph[0] / total, x1 = bx + 8 + (bw - 16) * ph[1] / total;
        var on = vt >= ph[0] && vt < ph[1] + (i === 2 ? 1 : 0);
        ctx.save(); ctx.globalAlpha = G;
        ctx.fillStyle = i === 1 ? (on ? "#ff8a3d" : "rgba(255,138,61,0.35)") : (on ? "#6f9bff" : "rgba(255,255,255,0.25)");
        ctx.fillRect(x0 + 1, by + 6, x1 - x0 - 2, 4);
        ctx.restore();
        label(ph[2], x0 + 3, by - 5, on ? "#ffffff" : "#8fa3c7", "left", 12, on ? 700 : 500);
      });
      var cx = bx + 8 + (bw - 16) * Math.min(1, vt / total);
      ctx.save(); ctx.globalAlpha = G; ctx.fillStyle = "#fff"; ctx.fillRect(cx - 1, by + 1, 2, 14); ctx.restore();
      // while away: say what the NPC is doing
      var a0 = NPC_PHASES[1][0] + 0.6, a1 = NPC_PHASES[1][1];
      var away = vt > a0 && vt < a1 ? ease(Math.min((vt - a0) / 0.4, (a1 - vt) / 0.4)) : 0;
      if (away > 0) {
        var s1 = k.away;
        ctx.save(); ctx.globalAlpha = away * G; ctx.font = "600 13px " + FONT;
        var w1 = ctx.measureText(s1).width + 34;
        var x1 = r.x + (r.w - w1) / 2, y1 = r.y + Math.round(r.h * 0.3);
        ctx.fillStyle = "rgba(8,16,36,0.82)"; ctx.fillRect(x1, y1, w1, 28);
        ctx.fillStyle = "#ff8a3d"; ctx.beginPath(); ctx.arc(x1 + 14, y1 + 14, 4 + Math.sin(l * 6), 0, 7); ctx.fill();
        ctx.restore();
        var g2 = G; G *= away; label(s1, x1 + 26, y1 + 14, "#ffffff", "left", 13, 600); G = g2;
      }
      // back: compare with the opening frame
      var back = ease((vt - k.back) / 0.5), npcPoster = poster(k.clip);
      if (back > 0 && npcPoster.complete && npcPoster.naturalWidth) {
        var w = Math.min(Math.round(r.w * 0.3), npcPoster.naturalWidth), h = Math.round(w * VH / VW), m = Math.max(8, r.w * 0.018);
        var pr = { x: r.x + r.w - w - m, y: r.y + m };
        ctx.save(); ctx.globalAlpha = back * G;
        ctx.fillStyle = "rgba(8,16,36,0.9)"; ctx.fillRect(pr.x - 2, pr.y - 2, w + 4, h + 22);
        ctx.drawImage(npcPoster, pr.x, pr.y, w, h);
        ctx.restore();
        var g3 = G; G *= back; label("Before", pr.x + 6, pr.y + h + 10, "#dfe7f7"); G = g3;
      }
      // case chip
      ctx.save(); ctx.globalAlpha = G; ctx.font = "700 14px " + FONT;
      var tw = ctx.measureText(k.title).width;
      ctx.fillStyle = "rgba(8,16,36,0.78)"; ctx.fillRect(r.x + 12, r.y + r.h - 92, tw + 54, 30);
      ctx.restore();
      label((cl.idx + 1) + "/" + c.cases.length, r.x + 24, r.y + r.h - 77, "#ff8a3d", "left", 12, 700);
      label(k.title, r.x + 52, r.y + r.h - 77, "#ffffff", "left", 14, 700);
      G = gc;
      setTag("");
    },
    limits: function (l, c, r, cl) {
      // big cards: what JiT-World offers and where it can go
      var k = cl.item;
      if (k.anim) sideCard(k, cl.local, k.dur, r);
      else if (k.groups) groupCard(k.groups, cl.local, k.dur, r); else bigCard(k.lines, cl.local, k.dur, r, !!k.accent);
      setTag("");
    }
  };

  var posters = {};
  function poster(key) {
    if (!posters[key]) { posters[key] = new Image(); posters[key].src = BASE + CLIPS[key] + ".jpg"; }
    return posters[key];
  }

  var lastTag = null;
  function setTag(s) {
    if (s === lastTag) return;
    lastTag = s;
    tag.textContent = s;
    tag.hidden = !s;
  }

  /* ── frame: picture, then the caption band ── */
  var cur = -1, curClip = "", film = null;
  function chapterAt(T) {
    for (var i = CH.length - 1; i >= 0; i--) if (T >= CH[i].t0) return i;
    return 0;
  }
  function render(t) {
    resize();
    var i = chapterAt(t), c = CH[i], l = t - c.t0;
    var cl = clipAt(c, l), clipId = i + ":" + cl.idx;
    if (clipId !== curClip) { curClip = clipId; needSeek = true; }
    if (i !== cur) { cur = i; if (c.preload) c.preload.forEach(video); }
    syncVideo(cl);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, cw, chh);
    var r = vrect();
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, cw, r.y + r.h); ctx.clip();
    var fadeIn = ease(l / 0.3);
    var fadeOut = (c.id === "project") ? 1 : ease((c.dur - l) / 0.3);
    G = fadeIn * fadeOut;
    var sh = r.w < 500 ? 0.7 : 0.8, dr = (c.id === "goal" || c.id === "limits") ? { x: r.x, y: 0, w: r.w, h: r.y + r.h } : r;
    DRAW[c.id](l / (c.slow || 1), c, dr, cl);
    G = 1;
    ctx.restore();

    var win = function (t, t0, t1) { return ease((t - t0) / 0.5) * ease((t1 - t) / 0.5); };
    // one large statement per chapter (per stage in the last one), held on screen
    var say = c.say, sa = win(l, 0.2, c.dur);
    if (c.id === "limits") say = "";
    var cap = { key: c.key, kicker: "", title: say, titleAlpha: sa, lift: c.id === "persist" ? 48 : 0 };
    cap.band = { x: r.x, y: 0, w: r.w, h: r.y };
    Film.overlay(ctx, { x: r.x, y: r.y, w: r.w, h: r.h }, cap);
  }

  film = Film(root, {
    chapters: CH.map(function (c) { return { t0: c.t0, dur: c.dur, label: c.label }; }),
    total: TOTAL,
    start: reduce ? CH[0].t0 + 7.9 : 0,
    render: render,
    overlay: "top",
    onSeek: function () { needSeek = true; },
    onVisible: function (v) {
      if (v) { var i = chapterAt(film.t); video(clipAt(CH[i], film.t - CH[i].t0).key || "lake"); }
      else for (var k in videos) videos[k].pause();
    }
  });
})();
