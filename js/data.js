/**
 * Canyu Zhao — Personal Academic Homepage Data
 * --------------------------------------------
 * Edit this file to add publications, projects, education, or awards.
 * To show a right-side visual teaser on /research/ (Tim Brooks style),
 * add `figure: "/images/your-teaser.jpg"` (or `.mp4`) to any publication.
 */

window.SITE_DATA = {
  profile: {
    name: "Canyu Zhao",
    role: "Ph.D. Student in Computer Science",
    lab: "State Key Lab of CAD&CG",
    institution: "Zhejiang University",
    location: "Shanghai, China",
    advisors: ["Chunhua Shen", "Hao Chen"],
    primaryEmail: "canyu.zhao@zju.edu.cn",
    secondaryEmail: "volcverse@gmail.com",
    socials: [
      {
        name: "Scholar",
        title: "Google Scholar",
        url: "https://scholar.google.com/citations?user=U_Mjiz8AAAAJ",
        icon: "scholar"
      },
      {
        name: "GitHub",
        title: "GitHub",
        url: "https://github.com/volcverse",
        icon: "github"
      },
      {
        name: "ORCID",
        title: "ORCID",
        url: "https://orcid.org/0009-0002-4142-6844",
        icon: "orcid"
      },
      {
        name: "X",
        title: "X / Twitter",
        url: "https://twitter.com/volcverse",
        icon: "twitter"
      }
    ]
  },

  researchInterests: [
    {
      index: "01",
      title: "Diffusion RL & Multimodal Generation",
      description:
        "Exploring the possibilities of multimodal generation across diffusion and flow models, from generalist perception and multi-view 3D editing to streaming video, audio-video control, and multi-objective RL alignment."
    },
    {
      index: "02",
      title: "Large Vision-Language Models",
      description:
        "Teaching multimodal models not just to describe what they are given, but to actively decide where to look, zoom in, and reason over long audio-visual streams through reinforcement learning."
    },
    {
      index: "03",
      title: "Embodied AI & Robotics",
      description:
        "Connecting visual representations and generative priors to physical manipulation through compact latent state and motion models, failure-aware robot world models, and agentic RL harnesses."
    },
    {
      index: "04",
      title: "Glasses-Free 3D Display",
      description:
        "Pairing binocular optical modeling with real-time deep-learning optimization to push wide-angle autostereoscopic displays past traditional space-bandwidth limits."
    }
  ],

  publications: [
    /* ===================== Published & Accepted ===================== */
    {
      id: "eyereal-nature-2025",
      title: "Glasses-free 3D display with ultrawide viewing range using deep learning",
      authors: "Weijie Ma, Zhangrui Zhao, Canyu Zhao, Wanli Ouyang, Han-Sen Zhong",
      venue: "Nature",
      venueDetail: "Nature, 2025",
      year: 2025,
      type: "Journal",
      tier: "highlight",
      firstAuthor: false,
      categories: ["3D Display"],
      blurb:
        "Real-time light-field optimization for a glasses-free 3D display that stays sharp at 1080p and 50+ Hz across more than 100° of viewing angle, built on low-cost optical hardware.",
      links: [
        { label: "DOI", url: "https://doi.org/10.1038/s41586-025-09752-y" },
        { label: "Paper", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12675290/" },
        { label: "Code", url: "https://github.com/WeijieMax/EyeReal" }
      ],
      bibtex: `@article{ma2025eyereal,
  title={Glasses-free 3D display with ultrawide viewing range using deep learning},
  author={Ma, Weijie and Zhao, Zhangrui and Zhao, Canyu and Ouyang, Wanli and Zhong, Han-Sen},
  journal={Nature},
  year={2025},
  doi={10.1038/s41586-025-09752-y}
}`
    },
    {
      id: "stamo-cvpr-2026",
      title: "StaMo: Unsupervised Learning of Generalizable Robot Motion from Compact State Representation",
      authors: "Mingyu Liu, Jiuhe Shu, Hui Chen, Zeju Li, Canyu Zhao, Jiange Yang, Shenyuan Gao, Hao Chen, Chunhua Shen",
      venue: "CVPR 2026",
      award: "Highlight",
      venueDetail: "CVPR 2026 (Highlight)",
      year: 2026,
      type: "Conference",
      tier: "highlight",
      firstAuthor: false,
      categories: ["Robotics"],
      blurb:
        "Compresses static robot observations into two latent tokens with a pre-trained DiT decoder, where token differences emerge directly as generalizable robot actions without video supervision.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2510.05057" },
        { label: "Code", url: "https://github.com/aim-uofa/StaMo" },
        { label: "Project", url: "https://aim-uofa.github.io/StaMo/" }
      ],
      bibtex: `@inproceedings{liu2026stamo,
  title={StaMo: Unsupervised Learning of Generalizable Robot Motion from Compact State Representation},
  author={Liu, Mingyu and Shu, Jiuhe and Chen, Hui and Li, Zeju and Zhao, Canyu and Yang, Jiange and Gao, Shenyuan and Chen, Hao and Shen, Chunhua},
  booktitle={IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
  year={2026}
}`
    },
    {
      id: "tinker-iclr-2026",
      title: "Tinker: Diffusion's Gift to 3D: Multi-View Consistent Editing From Sparse Inputs without Per-Scene Optimization",
      authors: "Canyu Zhao*, Xiaoman Li*, Tianjian Feng, Zhiyue Zhao, Hao Chen, Chunhua Shen",
      venue: "ICLR 2026",
      venueDetail: "ICLR 2026",
      year: 2026,
      type: "Conference",
      tier: "top",
      firstAuthor: true,
      categories: ["Diffusion"],
      blurb:
        "Zero-shot, multi-view consistent 3D editing from just one or two input images without per-scene finetuning, pairing a referring multi-view editor with video diffusion priors.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2508.14811" },
        { label: "Code", url: "https://github.com/aim-uofa/Tinker" },
        { label: "Project", url: "https://aim-uofa.github.io/Tinker/" }
      ],
      bibtex: `@inproceedings{zhao2026tinker,
  title={Tinker: Diffusion's Gift to 3D--Multi-View Consistent Editing From Sparse Inputs without Per-Scene Optimization},
  author={Zhao, Canyu and Li, Xiaoman and Feng, Tianjian and Zhao, Zhiyue and Chen, Hao and Shen, Chunhua},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2026}
}`
    },
    {
      id: "mmcontrol-eccv-2026",
      title: "MMControl: Unified Multi-Modal Control for Joint Audio-Video Generation",
      authors: "Liyang Li, Wen Wang, Canyu Zhao, Tianjian Feng, Zhiyue Zhao, Hao Chen, Chunhua Shen",
      venue: "ECCV 2026",
      venueDetail: "ECCV 2026",
      year: 2026,
      type: "Conference",
      tier: "top",
      firstAuthor: false,
      categories: ["Diffusion"],
      blurb:
        "Unified multi-modal conditioning for joint audio-video generation, keeping visual dynamics and acoustic cues tightly synchronized in a single pipeline.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2604.19679" },
        { label: "Project", url: "https://aim-uofa.github.io/MMControl/" }
      ],
      bibtex: `@inproceedings{li2026mmcontrol,
  title={MMControl: Unified Multi-Modal Control for Joint Audio-Video Generation},
  author={Li, Liyang and Wang, Wen and Zhao, Canyu and Feng, Tianjian and Zhao, Zhiyue and Chen, Hao and Shen, Chunhua},
  booktitle={European Conference on Computer Vision (ECCV)},
  year={2026}
}`
    },
    {
      id: "tp-grpo-icml-2026",
      title: "Alleviating Sparse Rewards by Modeling Step-Wise and Long-Term Sampling Effects in Flow-Based GRPO",
      authors: "Yunze Tong, Mushui Liu, Canyu Zhao, Wanggui He, Shiyi Zhang, Hongwei Zhang, Peng Zhang, Jinlong Liu, Ju Huang, Jiamang Wang, Hao Jiang, Pipei Huang",
      venue: "ICML 2026",
      venueDetail: "ICML 2026",
      year: 2026,
      type: "Conference",
      tier: "top",
      firstAuthor: false,
      categories: ["Diffusion"],
      blurb:
        "Replaces uniform outcome credit in flow-matching GRPO with step-level incremental rewards and hyperparameter-free turning-point detection for pivotal denoising steps.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2602.06422" }
      ],
      bibtex: `@inproceedings{tong2026tpgrpo,
  title={Alleviating Sparse Rewards by Modeling Step-Wise and Long-Term Sampling Effects in Flow-Based GRPO},
  author={Tong, Yunze and Liu, Mushui and Zhao, Canyu and He, Wanggui and Zhang, Shiyi and Zhang, Hongwei and Zhang, Peng and Liu, Jinlong and Huang, Ju and Wang, Jiamang and Jiang, Hao and Huang, Pipei},
  booktitle={International Conference on Machine Learning (ICML)},
  year={2026}
}`
    },
    {
      id: "active-o3-icml-2026",
      title: "Active-O3: Empowering Multimodal Large Language Models with Active Perception via GRPO",
      authors: "Muzhi Zhu*, Hao Zhong*, Canyu Zhao, Zongze Du, Zheng Huang, Mingyu Liu, Hao Chen, Cheng Zou, Jingdong Chen, Ming Yang, Chunhua Shen",
      venue: "ICML 2026",
      venueDetail: "ICML 2026",
      year: 2026,
      type: "Conference",
      tier: "top",
      firstAuthor: false,
      categories: ["VLM"],
      blurb:
        "Trains multimodal LLMs with pure GRPO reinforcement learning to actively choose where to zoom in across dense grounding, remote sensing, and autonomous driving scenes.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2505.21457" },
        { label: "Code", url: "https://github.com/aim-uofa/Active-o3" }
      ],
      bibtex: `@inproceedings{zhu2026activeo3,
  title={Active-O3: Empowering Multimodal Large Language Models with Active Perception via GRPO},
  author={Zhu, Muzhi and Zhong, Hao and Zhao, Canyu and Du, Zongze and Huang, Zheng and Liu, Mingyu and Chen, Hao and Zou, Cheng and Chen, Jingdong and Yang, Ming and Shen, Chunhua},
  booktitle={International Conference on Machine Learning (ICML)},
  year={2026}
}`
    },
    {
      id: "bridge-thinking-acting-icml-2026",
      title: "Bridge Thinking and Acting: Unleashing Physical Potential of VLM with Generalizable Action Expert",
      authors: "Mingyu Liu, Zheng Huang, Xiaoyi Lin, Muzhi Zhu, Canyu Zhao, Zongze Du, Yating Wang, Haoyi Zhu, Hao Chen, Chunhua Shen",
      venue: "ICML 2026",
      venueDetail: "ICML 2026",
      year: 2026,
      type: "Conference",
      tier: "top",
      firstAuthor: false,
      categories: ["VLM", "Robotics"],
      blurb:
        "Bridges high-level VLM planning and low-level physical control through sparse 3D waypoints, refined into dense robot actions by a point-cloud-conditioned action expert.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2510.03896" }
      ],
      bibtex: `@inproceedings{liu2026bridge,
  title={Bridge Thinking and Acting: Unleashing Physical Potential of VLM with Generalizable Action Expert},
  author={Liu, Mingyu and Huang, Zheng and Lin, Xiaoyi and Zhu, Muzhi and Zhao, Canyu and Du, Zongze and Wang, Yating and Zhu, Haoyi and Chen, Hao and Shen, Chunhua},
  booktitle={International Conference on Machine Learning (ICML)},
  year={2026}
}`
    },
    {
      id: "freercustom-ijcv-2026",
      title: "FreerCustom: Training-Free Multi-Concept Customization for Image and Video Generation",
      authors: "Canyu Zhao, Ganggui Ding, Wen Wang, Zhen Yang, Zide Liu, Hao Chen, Chunhua Shen",
      venue: "IJCV 2026",
      venueDetail: "International Journal of Computer Vision, Vol. 134 (1), 17, 2026",
      year: 2026,
      type: "Journal",
      tier: "top",
      firstAuthor: true,
      categories: ["Diffusion"],
      blurb:
        "Training-free single- and multi-concept customization for both image and video generation from a single reference image per concept, driven by multi-reference self-attention.",
      links: [
        { label: "Paper", url: "https://link.springer.com/article/10.1007/s11263-025-02623-z" }
      ],
      bibtex: `@article{zhao2026freercustom,
  title={FreerCustom: Training-Free Multi-Concept Customization for Image and Video Generation},
  author={Zhao, Canyu and Ding, Ganggui and Wang, Wen and Yang, Zhen and Liu, Zide and Chen, Hao and Shen, Chunhua},
  journal={International Journal of Computer Vision (IJCV)},
  volume={134},
  number={1},
  pages={17},
  year={2026},
  doi={10.1007/s11263-025-02623-z}
}`
    },
    {
      id: "sam2tap-ijcv-2026",
      title: "SAM2TAP: Repurposing Pre-trained Video Object Segmentation Models for Point Tracking",
      authors: "Zhiyue Zhao, Wen Wang, Canyu Zhao, Zhoujie Fu, Zhouhang Zhu, Jianjun Zhou, Hao Chen, Tong He, Chunhua Shen",
      venue: "IJCV 2026",
      venueDetail: "International Journal of Computer Vision, Vol. 134 (10), 434, 2026",
      year: 2026,
      type: "Journal",
      tier: "top",
      firstAuthor: false,
      categories: [],
      blurb:
        "Repurposes frozen SAM 2 video segmentation priors for dense point tracking with a lightweight token decoder, long-term feature memory, and spatial context attention.",
      links: [
        {
          label: "Scholar",
          url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=U_Mjiz8AAAAJ&citation_for_view=U_Mjiz8AAAAJ:dhFuZR0502QC"
        }
      ],
      bibtex: `@article{zhao2026sam2tap,
  title={SAM2TAP: Repurposing Pre-trained Video Object Segmentation Models for Point Tracking},
  author={Zhao, Zhiyue and Wang, Wen and Zhao, Canyu and Fu, Zhoujie and Zhu, Zhouhang and Zhou, Jianjun and Chen, Hao and He, Tong and Shen, Chunhua},
  journal={International Journal of Computer Vision (IJCV)},
  volume={134},
  number={10},
  pages={434},
  year={2026}
}`
    },
    {
      id: "diception-neurips-2025",
      title: "Diception: A Generalist Diffusion Model for Visual Perceptual Tasks",
      authors: "Canyu Zhao, Yanlong Sun, Mingyu Liu, Huanyi Zheng, Muzhi Zhu, Zhiyue Zhao, Hao Chen, Tong He, Chunhua Shen",
      venue: "NeurIPS 2025",
      award: "Spotlight",
      venueDetail: "NeurIPS 2025 (Spotlight)",
      year: 2025,
      type: "Conference",
      tier: "highlight",
      firstAuthor: true,
      categories: ["Diffusion"],
      blurb:
        "Turns a pre-trained text-to-image diffusion model into a generalist visual perception model, matching SAM-ViT-H with 0.06% of the labeled data and adapting to new tasks from 50 images.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2502.17157" },
        { label: "Code", url: "https://github.com/aim-uofa/Diception" },
        { label: "Project", url: "https://aim-uofa.github.io/Diception/" }
      ],
      bibtex: `@inproceedings{zhao2025diception,
  title={Diception: A Generalist Diffusion Model for Visual Perceptual Tasks},
  author={Zhao, Canyu and Sun, Yanlong and Liu, Mingyu and Zheng, Huanyi and Zhu, Muzhi and Zhao, Zhiyue and Chen, Hao and He, Tong and Shen, Chunhua},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  year={2025}
}`
    },
    {
      id: "moviedreamer-iclr-2025",
      title: "MovieDreamer: Hierarchical Generation for Coherent Long Visual Sequence",
      authors: "Canyu Zhao*, Mingyu Liu*, Wen Wang*, Weihua Chen, Fan Wang, Hao Chen, Bo Zhang, Chunhua Shen",
      venue: "ICLR 2025",
      venueDetail: "ICLR 2025",
      year: 2025,
      type: "Conference",
      tier: "top",
      firstAuthor: true,
      categories: ["Diffusion", "VLM"],
      blurb:
        "Hierarchical long-video generation pairing autoregressive narrative planning with diffusion rendering and multimodal scripts to keep characters and plots consistent across scenes.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2407.16655" },
        { label: "Project", url: "https://aim-uofa.github.io/MovieDreamer/" }
      ],
      bibtex: `@inproceedings{zhao2025moviedreamer,
  title={MovieDreamer: Hierarchical Generation for Coherent Long Visual Sequence},
  author={Zhao, Canyu and Liu, Mingyu and Wang, Wen and Chen, Weihua and Wang, Fan and Chen, Hao and Zhang, Bo and Shen, Chunhua},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2025}
}`
    },
    {
      id: "omni-r1-neurips-2025",
      title: "Omni-R1: Reinforcement Learning for Omnimodal Reasoning via Two-System Collaboration",
      authors: "Hao Zhong*, Muzhi Zhu*, Zongze Du, Zheng Huang, Canyu Zhao, Mingyu Liu, Wen Wang, Hao Chen, Chunhua Shen",
      venue: "NeurIPS 2025",
      venueDetail: "NeurIPS 2025",
      year: 2025,
      type: "Conference",
      tier: "top",
      firstAuthor: false,
      categories: ["VLM"],
      blurb:
        "Two-system omnimodal RL framework: a global reasoning model selects informative audio-visual keyframes while a detail system performs high-resolution pixel grounding.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2505.20256" },
        { label: "Code", url: "https://github.com/aim-uofa/Omni-R1" }
      ],
      bibtex: `@inproceedings{zhong2025omnir1,
  title={Omni-R1: Reinforcement Learning for Omnimodal Reasoning via Two-System Collaboration},
  author={Zhong, Hao and Zhu, Muzhi and Du, Zongze and Huang, Zheng and Zhao, Canyu and Liu, Mingyu and Wang, Wen and Chen, Hao and Shen, Chunhua},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  year={2025}
}`
    },
    {
      id: "autostory-ijcv-2025",
      title: "AutoStory: Generating Diverse Storytelling Images with Minimal Human Efforts",
      authors: "Wen Wang*, Canyu Zhao*, Hao Chen, Zhekai Chen, Kecheng Zheng, Chunhua Shen",
      venue: "IJCV 2025",
      venueDetail: "International Journal of Computer Vision, Vol. 133 (6), 3083–3104, 2025",
      year: 2025,
      type: "Journal",
      tier: "top",
      firstAuthor: true,
      categories: ["Diffusion"],
      blurb:
        "Generates diverse, character-consistent multi-image stories straight from text by combining LLM layout planning with dense sketch and keypoint conditioning.",
      links: [
        { label: "DOI", url: "https://doi.org/10.1007/s11263-024-02309-y" },
        { label: "Paper", url: "https://link.springer.com/article/10.1007/s11263-024-02309-y" },
        { label: "Code", url: "https://github.com/aim-uofa/AutoStory" },
        { label: "Project", url: "https://aim-uofa.github.io/AutoStory/" }
      ],
      bibtex: `@article{wang2025autostory,
  title={AutoStory: Generating Diverse Storytelling Images with Minimal Human Efforts},
  author={Wang, Wen and Zhao, Canyu and Chen, Hao and Chen, Zhekai and Zheng, Kecheng and Shen, Chunhua},
  journal={International Journal of Computer Vision (IJCV)},
  volume={133},
  number={6},
  pages={3083--3104},
  year={2025},
  doi={10.1007/s11263-024-02309-y}
}`
    },
    {
      id: "freecustom-cvpr-2024",
      title: "FreeCustom: Tuning-Free Customized Image Generation for Multi-Concept Composition",
      authors: "Ganggui Ding*, Canyu Zhao*, Wen Wang*, Zhen Yang, Zide Liu, Hao Chen, Chunhua Shen",
      venue: "CVPR 2024",
      venueDetail: "CVPR 2024, pp. 9089–9098",
      year: 2024,
      type: "Conference",
      tier: "top",
      firstAuthor: true,
      categories: ["Diffusion"],
      blurb:
        "Tuning-free multi-concept image composition using one reference image per concept, powered by multi-reference self-attention and weighted masks.",
      links: [
        {
          label: "Paper",
          url: "https://openaccess.thecvf.com/content/CVPR2024/html/Ding_FreeCustom_Tuning-Free_Customized_Image_Generation_for_Multi-Concept_Composition_CVPR_2024_paper.html"
        },
        { label: "Code", url: "https://github.com/aim-uofa/FreeCustom" }
      ],
      bibtex: `@inproceedings{ding2024freecustom,
  title={FreeCustom: Tuning-Free Customized Image Generation for Multi-Concept Composition},
  author={Ding, Ganggui and Zhao, Canyu and Wang, Wen and Yang, Zhen and Liu, Zide and Chen, Hao and Shen, Chunhua},
  booktitle={IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
  pages={9089--9098},
  year={2024}
}`
    },

    /* ===================== Preprints ===================== */
    {
      id: "marble-arxiv-2026",
      title: "MARBLE: Multi-Aspect Reward Balance for Diffusion RL",
      authors: "Canyu Zhao, Hao Chen, Yunze Tong, Yu Qiao, Jiacheng Li, Chunhua Shen",
      venue: "arXiv 2026",
      venueDetail: "Preprint, arXiv:2605.06507",
      year: 2026,
      type: "Preprint",
      tier: "preprint",
      firstAuthor: true,
      categories: ["Diffusion"],
      blurb:
        "Harmonizes conflicting rewards in multi-aspect diffusion RL directly in gradient space via amortized quadratic programming, optimizing five rewards on SD3.5 at roughly single-reward speed.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2605.06507" }
      ],
      bibtex: `@article{zhao2026marble,
  title={MARBLE: Multi-Aspect Reward Balance for Diffusion RL},
  author={Zhao, Canyu and Chen, Hao and Tong, Yunze and Qiao, Yu and Li, Jiacheng and Shen, Chunhua},
  journal={arXiv preprint arXiv:2605.06507},
  year={2026}
}`
    },
    {
      id: "infinityedit-arxiv-2026",
      title: "InfinityEdit: Infinite Video Editing with a Lightweight Edit-Ignition Adapter",
      authors: "Yunze Tong, Mushui Liu, Canyu Zhao, Shiyi Zhang, Didi Zhu, Peng Zhang, Wanggui He, Jinlong Liu, Ying Chen, Hao Jiang, Pipei Huang, Bo Zheng",
      venue: "arXiv 2026",
      venueDetail: "Preprint, arXiv:2608.20910",
      year: 2026,
      type: "Preprint",
      tier: "preprint",
      firstAuthor: false,
      categories: ["Diffusion"],
      blurb:
        "Streaming, unbounded video editing via a lightweight Edit-Ignition Adapter that activates only when a new edit instruction arrives, preserving long-horizon generation stability.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2608.20910" },
        { label: "Code", url: "https://github.com/YunzeTong/InfinityEdit" },
        { label: "Project", url: "https://yunzetong.github.io/InfinityEdit/" }
      ],
      bibtex: `@article{tong2026infinityedit,
  title={InfinityEdit: Infinite Video Editing with a Lightweight Edit-Ignition Adapter},
  author={Tong, Yunze and Liu, Mushui and Zhao, Canyu and Zhang, Shiyi and Zhu, Didi and Zhang, Peng and He, Wanggui and Liu, Jinlong and Chen, Ying and Jiang, Hao and Huang, Pipei and Zheng, Bo},
  journal={arXiv preprint arXiv:2608.20910},
  year={2026}
}`
    },
    {
      id: "beyond-happy-path-arxiv-2026",
      title: "Beyond the Happy Path: Generalizing Robot World Models from Simulated Failures",
      authors: "Zhiyue Zhao, Mingyu Liu, Bolin Zhang, Liyang Li, Guangyu Huang, Canyu Zhao, Jinchuan Shi, Haokai Zhang, Hao Chen, Chunhua Shen",
      venue: "arXiv 2026",
      venueDetail: "Preprint, arXiv:2611.33925",
      year: 2026,
      type: "Preprint",
      tier: "preprint",
      firstAuthor: false,
      categories: ["Robotics"],
      blurb:
        "Trains action-conditioned robot world models on 62k simulated failure trajectories (grasp slips, tilts, and misses) so physical rollouts stay accurate off the happy path.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2611.33925" }
      ],
      bibtex: `@article{zhao2026beyond,
  title={Beyond the Happy Path: Generalizing Robot World Models from Simulated Failures},
  author={Zhao, Zhiyue and Liu, Mingyu and Zhang, Bolin and Li, Liyang and Huang, Guangyu and Zhao, Canyu and Shi, Jinchuan and Zhang, Haokai and Chen, Hao and Shen, Chunhua},
  journal={arXiv preprint arXiv:2611.33925},
  year={2026}
}`
    },
    {
      id: "roboharness-rl-arxiv-2026",
      title: "RoboHarness-RL: Agentic Reinforcement Learning for VLM-Based Robot Manipulation",
      authors: "Liyang Li, Mingyu Liu, Xiaoman Li, Zhiyue Zhao, Jin-Chuan Shi, Canyu Zhao, Haokai Zhang, Jinyuan Tian, Linhao Zhong, Hao Chen, Chunhua Shen",
      venue: "arXiv 2026",
      venueDetail: "Preprint, arXiv:2611.32016",
      year: 2026,
      type: "Preprint",
      tier: "preprint",
      firstAuthor: false,
      categories: ["VLM", "Robotics"],
      blurb:
        "Multi-turn agentic RL for open-weight VLMs in robotic manipulation, optimizing perception, planning, and control tool calls with a lightweight context harness.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2611.32016" }
      ],
      bibtex: `@article{li2026roboharness,
  title={RoboHarness-RL: Agentic Reinforcement Learning for VLM-Based Robot Manipulation},
  author={Li, Liyang and Liu, Mingyu and Li, Xiaoman and Zhao, Zhiyue and Shi, Jin-Chuan and Zhao, Canyu and Zhang, Haokai and Tian, Jinyuan and Zhong, Linhao and Chen, Hao and Shen, Chunhua},
  journal={arXiv preprint arXiv:2611.32016},
  year={2026}
}`
    },
    {
      id: "notvla-arxiv-2025",
      title: "NoTVLA: Narrowing of Dense Action Trajectories for Generalizable Robot Manipulation",
      authors: "Zheng Huang, Mingyu Liu, Xiaoyi Lin, Muzhi Zhu, Canyu Zhao, Zongze Du, Xiaoman Li, Yiduo Jia, Hao Zhong, Hao Chen, Chunhua Shen",
      venue: "arXiv 2025",
      venueDetail: "Preprint, arXiv:2510.03895",
      year: 2025,
      type: "Preprint",
      tier: "preprint",
      firstAuthor: false,
      categories: ["VLM", "Robotics"],
      blurb:
        "Avoids catastrophic forgetting in VLA models by pruning dense action chunks down to sparse end-effector trajectories, cutting compute by over an order of magnitude.",
      links: [
        { label: "arXiv", url: "https://arxiv.org/abs/2510.03895" },
        { label: "Code", url: "https://github.com/aim-uofa/NoTVLA" }
      ],
      bibtex: `@article{huang2025notvla,
  title={NoTVLA: Narrowing of Dense Action Trajectories for Generalizable Robot Manipulation},
  author={Huang, Zheng and Liu, Mingyu and Lin, Xiaoyi and Zhu, Muzhi and Zhao, Canyu and Du, Zongze and Li, Xiaoman and Jia, Yiduo and Zhong, Hao and Chen, Hao and Shen, Chunhua},
  journal={arXiv preprint arXiv:2510.03895},
  year={2025}
}`
    }
  ],

  projects: [
    {
      title: "Tencent ARC Lab",
      subtitle: "Game Agents & Game World Models",
      period: "Present",
      status: "Ongoing",
      description:
        "Exploring game agents and game world models at Tencent ARC Lab.",
      links: []
    },
    {
      title: "DreamFace",
      subtitle: "Commercial AI Platform for Image & Video Generation",
      period: "Nov 2025 – Jul 2026",
      status: "Completed",
      description:
        "Contributed to video generation foundation models, video agents, and training director and storyboarding agents for DreamFace, an AI creative platform for avatar video, video synthesis, and photography.",
      links: [
        { label: "Visit Platform", url: "https://www.dreamfaceapp.com/" }
      ]
    }
  ],

  education: [
    {
      degree: "Ph.D. in Computer Science and Technology",
      institution: "Zhejiang University, State Key Lab of CAD&CG",
      period: "2025 – Present",
      details: "Advisors: Prof. Chunhua Shen, Prof. Hao Chen"
    },
    {
      degree: "M.S. in Computer Science and Technology",
      institution: "Zhejiang University, State Key Lab of CAD&CG",
      period: "2023 – 2025",
      details: "Advisors: Prof. Chunhua Shen, Prof. Hao Chen"
    },
    {
      degree: "B.S. in Computer Science and Technology",
      institution: "Zhejiang University",
      period: "2019 – 2023",
      details: "GPA: 3.98 / 4.00 · Graduated with Honors"
    }
  ],

  awards: [
    {
      year: "2026",
      title: "National Scholarship",
      org: "Ministry of Education of the People's Republic of China / Zhejiang University"
    },
    {
      year: "2026",
      title: "CVPR Highlight Paper",
      org: "IEEE/CVF Conference on Computer Vision and Pattern Recognition (StaMo)"
    },
    {
      year: "2025",
      title: "NeurIPS Spotlight Paper Award",
      org: "The 39th Annual Conference on Neural Information Processing Systems (Diception)"
    },
    {
      year: "2024, 2025",
      title: "Outstanding Master Student & Award for All-rounded MS Student",
      org: "Zhejiang University"
    },
    {
      year: "2022, 2023",
      title: "Model Student for Outstanding Academic Performance & Outstanding Graduate",
      org: "Zhejiang University"
    },
    {
      year: "2021, 2022",
      title: "Zhejiang Province Scholarship (×2)",
      org: "Zhejiang Provincial Government"
    },
    {
      year: "2020 – 2022",
      title: "Zhejiang University Scholarship",
      org: "Zhejiang University (3 consecutive years)"
    }
  ]
};
