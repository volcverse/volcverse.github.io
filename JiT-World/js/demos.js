/* Demo catalogue. Each id maps to assets/demos/<id>.mp4 (three stacked layers:
   generated video, 2D boxes, 3D box world) and assets/demos/<id>.jpg (poster). */
window.JIT_DEMOS = {
  hero: ["ball-pass", "coast-return", "twohands-fold-towel-motion3", "onscreen-dog-inspect"],
  reel: {
    src: "highlights-reel.mp4?v=10",
    poster: "highlights-reel.jpg?v=10",
    duration: 27.167,
    shots: [
      { id: "rig-ice", t0: 0.000, t1: 2.250, title: "Coherent World Traversal" },
      { id: "atrium-pull-zoom", t0: 2.250, t1: 4.500, title: "Hitchcock Zoom (Dolly Zoom)" },
      { id: "twohands-fold-towel-motion3", t0: 4.500, t1: 6.750, title: "Deformable Object Interaction" },
      { id: "frozen-lemon", t0: 6.750, t1: 8.833, title: "Bullet-Time Control" },
      { id: "ball-pass", t0: 8.833, t1: 10.833, title: "Multi-NPC Physical Interaction" },
      { id: "courtyard-red-walker", t0: 10.833, t1: 14.667, title: "Out-of-Sight Dynamics" },
      { id: "viaduct-track", t0: 14.667, t1: 16.917, title: "Large-Scale Dynamic Scenes" },
      { id: "snap-carriage", t0: 16.917, t1: 18.917, title: "Instant Focal-Length Shift" },
      { id: "social-give-cup-motion3", t0: 18.917, t1: 20.917, title: "Responsive NPC Interaction" },
      { id: "garage-arc", t0: 20.917, t1: 23.000, title: "Camera Orbit" },
      { id: "helicopter-track", t0: 23.000, t1: 25.000, title: "Dynamic Aerial Tracking" },
      { id: "coast-return", t0: 25.000, t1: 27.167, title: "Continuous World Exploration" }
    ]
  },

  groups: [
    {
      id: "explore",
      label: "Explore",
      blurb: "",
      items: [
        { id: "coast-return", title: "Boardwalk", text: "Turn around on a boardwalk, passing the sea view." },
        { id: "roam-harbor-left", title: "Harbor path", text: "Walk the breakwater while looking left." },
        { id: "roam-covered-right", title: "Covered walkway", text: "Walk under the roof while looking right." },
        { id: "roam-orchard-straight", title: "Orchard", text: "Walk straight between the trees." },
        { id: "roam-dune-straight", title: "Coastal dunes", text: "Walk straight toward the sea." },
        { id: "roam-rock-valley-survey-right-10s", title: "Rock valley trail", text: "Follow the trail and survey the right wall." },
        { id: "roam-dune-station-turn-entry-10s", title: "Dune station", text: "Turn around the station hut." },
        { id: "roam-park-gazebo-revisit-10s", title: "Lakeside park", text: "Walk the lakeside path toward the gazebo." },
        { id: "glass-walk", title: "Greenhouse aisle", text: "Walk the aisle, glancing right and then left." }
      ]
    },
    {
      id: "interact",
      label: "Interact & NPCs",
      blurb: "",
      items: [
        { id: "twohands-fold-towel-motion3", title: "Folding", text: "Fold a towel in half, then in half again." },
        { id: "objects-cup-coaster-motion2", title: "Hand and object", text: "Place a cup on a coaster." },
        { id: "tea-box-close-reopen-pinned-history", title: "State change", text: "Close the box lid, then open it again. The medallion is still inside." },
        { id: "social-give-cup-motion3", title: "Social", text: "Hand a cup to another person." },
        { id: "objects-straighten-frame-motion1", title: "Picture frame", text: "Pick up a picture frame and set it upright." },
        { id: "ball-pass", title: "Throw and catch", text: "Two players toss a ball back and forth." },
        { id: "ball-ego", title: "First-person toss", text: "Toss a ball to another person." },
        { id: "ball-ego-bounce", title: "Throw and bounce", text: "Throw a ball onto the ground." },
        { id: "carry-angle-0", title: "Carrying", text: "Move a crate to nearby ground." },
        { id: "onscreen-dog-inspect", title: "Golden retriever", text: "A dog plays with a ball." },
        { id: "onscreen-garden-inspect", title: "Flowerpot", text: "A man walks over to a flowerpot." },
        { id: "onscreen-river-shift", title: "Barrel", text: "A woman pushes a barrel." },
        { id: "onscreen-rabbit-inspect", title: "Rabbit", text: "A rabbit eats a carrot." },
        { id: "onscreen-goat-inspect", title: "Goat", text: "A goat eats from a trough." }
      ]
    },
    {
      id: "unseen",
      label: "Out of sight",
      blurb: "Things keep moving behind occluders and while the camera looks elsewhere.",
      items: [
        { id: "river-push--willow", title: "NPC task", text: "An NPC pushes the blue barrel to the right while the camera is away." },
        { id: "cat-nudge-short", title: "Cat and ball", text: "A cat nudges a ball while the camera is away." },
        { id: "pond-duck-side-gh1400", title: "Duck", text: "A duck drifts behind the planting island and reappears." },
        { id: "courtyard-red-walker", title: "Courtyard", text: "A pedestrian crosses the courtyard and leaves the original view." },
        { id: "park-yellow-walker", title: "Botanical garden", text: "A pedestrian walks into the side view." },
        { id: "cart-short", title: "Cart", text: "A cart passes behind a stone partition." },
        { id: "ball-short", title: "Hedge", text: "A ball rolls behind a hedge and comes out the other side." }
      ]
    },
    {
      id: "camera",
      label: "Filming techniques",
      blurb: "",
      items: [
        { id: "rig-ice", title: "Vehicle rig, ice cave", text: "The camera rides on the rover into an ice cave. The rover stays fixed in the frame while the cave sweeps past." },
        { id: "viaduct-track", title: "Tracking shot, viaduct", text: "The camera tracks a train as it crosses a stone viaduct in a desert canyon." },
        { id: "snap-carriage", title: "Snap zoom", text: "A fixed camera holds a wide view of a night carriage, then snaps its zoom onto the suitcase." },
        { id: "atrium-pull-zoom", title: "Dolly zoom, pull back", text: "The camera pulls back while zooming in. The piano keeps its size as the atrium looms behind it." },
        { id: "atrium-push-zoom", title: "Dolly zoom, push in", text: "The camera pushes in while zooming out. The piano keeps its size as the atrium stretches away behind it." },
        { id: "temple-zoom", title: "Dolly zoom, temple", text: "The camera pushes toward the sarcophagus while widening its view, so the colonnade stretches away." },
        { id: "frozen-lemon", title: "Frozen moment", text: "The camera arcs around a lemon wedge and ice cubes held still in mid-air above a glass." },
        { id: "garage-arc", title: "Arc shot", text: "The camera circles the car in a parking garage." },
        { id: "helicopter-track", title: "Helicopter tracking shot", text: "An aerial camera follows a car chase down a freeway, drifting sideways to look down at an angle." },
        { id: "roadside", title: "Locked-off shot", text: "A fixed camera watches cars pass in both directions on a motorway." }
      ]
    }
  ],

  /* Four clips per scene share the first frame and the camera path.
     Only the NPC action differs, and it happens while the camera is away.
     away: [start, end] seconds of the look-away part, used for the phase bar. */
  whatif: [
    {
      id: "garden", label: "Stone pavilion", away: [2.0, 8.3],
      actions: ["Take one step toward the camera", "Walk to the front right of the bench", "Step onto the bench", "Raise one hand and wave"]
    },
    {
      id: "river", label: "Riverside cabin", away: [2.0, 8.3],
      actions: ["Push the blue barrel to the right", "Walk along the bank to the right of the cabin", "Bend over the planter", "Walk left of the cabin and stop by the river"]
    }
  ]
};
