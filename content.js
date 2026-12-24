/*
  ALL THE TEXT OF THE SITE LIVES IN THIS FILE.

  How to edit:
  - Change only the words between the quotes: 'like this'.
  - Keep the quotes, commas and brackets as they are.
  - If your text has an apostrophe, write it with double quotes: "client's account".
  - Save the file and refresh the browser.
  - Before you put the site online, run:  node build.js
    (it also fetches your newest Medium posts and updates what Google reads).
  - If the page shows a red "content.js has a mistake" bar, undo your last change.
*/
window.PORTFOLIO = {

  /* ---------- You ---------- */
  name: 'Madhav Prajapati',
  initials: 'MP',                       // shown in the logo and the centre of the map
  email: 'madhav5mar2001@gmail.com',
  // The button under the headline opens this. To offer your resume PDF instead, write:
  //   resumeFile: 'assets/Madhav_Prajapati_Resume.pdf',   and set resumeButton below to 'Download resume'
  resumeFile: 'https://www.linkedin.com/in/madhavprajapati/',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/madhavprajapati/' },
    { label: 'GitHub', url: 'https://github.com/madhav8890' },
    { label: 'Blog', url: 'https://medium.com/@MadhavPrajapati' }
  ],

  /* ---------- Search engines and link previews ----------
     title and description are what Google and LinkedIn show for your site.
     Keep the title under 60 characters and the description under 160.
     siteUrl: leave empty until you have a domain, then write it like 'https://yourname.dev'. */
  seo: {
    title: 'Madhav Prajapati | DevOps Engineer (Kubernetes, AWS, GitOps)',
    description: 'Madhav Prajapati is a DevOps engineer in India who builds and runs Kubernetes platforms on AWS EKS: GitOps with Argo CD, observability, CI/CD and security.',
    jobTitle: 'DevOps Engineer',
    location: 'Bhopal, India',
    siteUrl: 'https://madhav8890.github.io',
    image: 'assets/social-preview.png'   // the picture shown when your link is shared
  },

  /* ---------- Top of the page ---------- */
  hero: {
    command: 'madhav@bhopal:~$ whoami',
    headline: 'Production that stays boring',
    intro: "I'm Madhav Prajapati, a DevOps engineer. I build and run self-hosted Kubernetes platforms on AWS EKS, with a focus on security, reliability and cost.",
    primaryButton: 'Contact me',
    resumeButton: 'View LinkedIn',
    facts: [
      { value: '~3 yrs', label: 'in production DevOps' },
      { value: '15+', label: 'tools run as GitOps' },
      { value: 'AWS EKS', label: 'Kubernetes platform' }
    ]
  },

  /* ---------- Skills: used by the animated map AND the tabs ----------
     short = the 2-4 letters inside the circle on the map.
     ring  = which orbit the circle sits on: 0 (inner), 1 (middle) or 2 (outer).
     note  = one short line about how you used the tool. It can be empty: ''.  */
  skills: {
    command: '$ kubectl get tools --all-namespaces',
    heading: 'One engineer, the whole platform',
    text: 'Pick an area to see the tools I work with and what I used them for.',
    areas: [
      { short: 'K8s', label: 'Kubernetes', ring: 0, tools: [
        { name: 'EKS', note: 'The production platform runs here' },
        { name: 'Helm', note: 'Upstream values plus per-environment overrides' },
        { name: 'Docker', note: 'Container images for every service' },
        { name: 'Autoscaling', note: 'Rolling updates and horizontal autoscaling' },
        { name: 'Sealed Secrets', note: 'Encrypted secrets delivered through Git' },
        { name: 'IRSA', note: 'AWS access per service account' }
      ] },
      { short: 'CD', label: 'GitOps and CI/CD', ring: 0, tools: [
        { name: 'Argo CD', note: 'Every deployment goes through it' },
        { name: 'ApplicationSets', note: 'One repository drives the whole fleet' },
        { name: 'Jenkins', note: 'Runs on EKS, fully managed as code' },
        { name: 'Job DSL', note: 'Pipelines defined as code' },
        { name: 'GitHub Actions', note: 'CI/CD for containerized apps' },
        { name: 'ECR', note: 'Image registry for every build' }
      ] },
      { short: 'OBS', label: 'Observability', ring: 0, tools: [
        { name: 'Grafana', note: 'Dashboards and self-service alerting' },
        { name: 'Mimir', note: 'Metrics storage and alert rules' },
        { name: 'Loki', note: 'Logs' },
        { name: 'Tempo', note: 'Traces' },
        { name: 'Grafana Alloy', note: 'The collection layer' },
        { name: 'Prometheus', note: 'Monitoring for Kubernetes workloads' },
        { name: 'Slack alerts', note: 'Routed to the right on-call engineer' }
      ] },
      { short: 'AWS', label: 'AWS', ring: 1, tools: [
        { name: 'VPC', note: 'Public and private subnets, bastion, tight security groups' },
        { name: 'EC2', note: 'Private instances behind a load balancer' },
        { name: 'IAM', note: 'Least-privilege access' },
        { name: 'S3', note: '' },
        { name: 'RDS', note: '' },
        { name: 'Route 53', note: '' },
        { name: 'Lambda', note: '' },
        { name: 'CloudWatch', note: '' },
        { name: 'Load balancers', note: 'The only public entry point' },
        { name: 'ElastiCache', note: 'Redis for Dockerized workloads' }
      ] },
      { short: 'IaC', label: 'Infrastructure as code', ring: 1, tools: [
        { name: 'Terraform', note: "A client's full environment in their own AWS account" },
        { name: 'Auto Scaling', note: 'High availability with an ALB' },
        { name: 'CloudFormation', note: 'VPC templates' },
        { name: 'Multi-environment', note: 'Repeatable, one-shot delivery' }
      ] },
      { short: 'DATA', label: 'Data and platform', ring: 1, tools: [
        { name: 'Airflow', note: 'Workflow orchestration, SSO-gated' },
        { name: 'Kafka', note: 'With Kafbat UI' },
        { name: 'Consul', note: 'Source of truth for database access' },
        { name: 'PostgreSQL', note: 'Per-engineer least-privilege accounts' },
        { name: 'MongoDB', note: 'Per-engineer least-privilege accounts' },
        { name: 'SonarQube', note: 'Code quality, SSO-gated' }
      ] },
      { short: 'PY', label: 'Automation', ring: 2, tools: [
        { name: 'Python', note: 'Hourly reconciler for database roles' },
        { name: 'Bash', note: 'CLI tools with shell autocomplete' },
        { name: 'Flask', note: '' }
      ] },
      { short: 'OS', label: 'Linux', ring: 2, tools: [
        { name: 'RHEL 9', note: '' },
        { name: 'Ubuntu', note: '' },
        { name: 'CentOS', note: '' },
        { name: 'Nginx', note: '' }
      ] }
    ]
  },

  /* ---------- Pipeline section ---------- */
  pipeline: {
    command: '$ git push origin main',
    heading: 'From commit to production, all as code',
    text: 'I designed the delivery path from scratch. Jenkins builds and pushes the image, updates the Helm tag in Git, and Argo CD deploys what Git says.',
    points: ['Pipelines as code', 'Git is the only way in', 'Ephemeral build agents', 'Rollback is a Git revert'],
    windowTitle: 'pipeline · main',
    windowNote: 'sample run',
    stages: [
      { name: 'Commit', detail: 'Pull request and review' },
      { name: 'Jenkins build', detail: 'Job DSL and declarative Jenkinsfiles' },
      { name: 'Push to ECR', detail: 'Container image stored' },
      { name: 'Helm tag in Git', detail: 'Image tag updated by the pipeline' },
      { name: 'Argo CD sync', detail: 'ApplicationSets deploy it' },
      { name: 'Live on EKS', detail: 'Healthy and serving traffic' }
    ]
  },

  /* ---------- Monitoring section ---------- */
  observability: {
    command: '$ ./observe --stack lgtm',
    heading: 'Metrics, logs and traces in one place',
    text: 'I built the Grafana, Mimir, Loki and Tempo stack end to end, with Grafana Alloy collecting. Alert rules are created automatically and reach the right on-call engineer on Slack.',
    flow: ['Apps', 'Alloy', 'Mimir · Loki · Tempo', 'Grafana', 'Slack on-call'],
    windowTitle: 'dashboard · platform overview',
    windowNote: 'sample view, not live data',
    // level is 'info' or 'warn'
    logs: [
      { level: 'info', text: 'alert rule created from service config' },
      { level: 'info', text: 'rule synced to Mimir' },
      { level: 'warn', text: 'alert firing, routed to the service on-call' },
      { level: 'info', text: 'Slack notification delivered' },
      { level: 'info', text: 'alert resolved' }
    ]
  },

  /* ---------- GitOps section ---------- */
  gitops: {
    command: '$ tree gitops/',
    heading: 'One repository is the source of truth',
    text: 'Each tool has upstream values plus a small override per environment. Argo CD ApplicationSets turn the tree into running apps across the fleet.',
    windowTitle: 'gitops · repo and apps',
    windowNote: 'simplified example',
    tree: [
      'gitops/',
      '├── applicationsets/',
      '│   ├── platform.yaml',
      '│   └── services.yaml',
      '├── charts/',
      '│   ├── grafana/',
      '│   │   ├── values.yaml',
      '│   │   ├── values-staging.yaml',
      '│   │   └── values-prod.yaml',
      '│   ├── jenkins/',
      '│   └── airflow/',
      '└── README.md'
    ],
    appSet: { name: 'ApplicationSet', detail: 'platform' },
    apps: ['grafana', 'jenkins', 'airflow'],      // exactly three
    appStatus: 'Synced · Healthy'
  },

  /* ---------- Service graph section ----------
     The six boxes, in this order: entry, frontend, backend, then the three on the right. */
  serviceGraph: {
    command: '$ ./trace --service-graph',
    heading: 'See which service calls which',
    text: 'Tempo draws this map from traces, so a slow request shows where it spends its time. Sample graph, not a real system.',
    nodes: [
      { name: 'Ingress', kind: 'nginx' },
      { name: 'frontend', kind: 'service' },
      { name: 'backend API', kind: 'service' },
      { name: 'PostgreSQL', kind: 'database' },
      { name: 'Kafka', kind: 'events' },
      { name: 'MongoDB', kind: 'database' }
    ]
  },

  /* ---------- Case studies: add, remove or reorder freely ---------- */
  work: {
    command: '$ ls case-studies/',
    heading: 'What I have built',
    items: [
      { tag: 'GitOps platform',
        title: 'A self-hosted platform on AWS EKS, 100% GitOps',
        text: 'Designed the delivery strategy from scratch: one source-of-truth repository, Argo CD ApplicationSets and a standard Helm structure applied across the fleet.',
        result: '15+ tools, every change through Git' },
      { tag: 'Observability',
        title: 'Self-service alerting on Grafana and Mimir',
        text: 'Built the full Grafana, Mimir, Loki and Tempo stack with Grafana Alloy, plus a system that creates and updates alert rules automatically.',
        result: 'Alerts reach the right on-call on Slack' },
      { tag: 'Security',
        title: 'Zero-standing-privilege database access',
        text: 'Replaced shared admin credentials with per-engineer, least-privilege PostgreSQL and MongoDB accounts, a CLI to connect by service name, and an hourly reconciler.',
        result: 'Temporary access expires on its own' },
      { tag: 'CI/CD',
        title: 'Jenkins on EKS, fully managed as code',
        text: 'Pipelines defined with Job DSL and declarative Jenkinsfiles build backend and frontend services, push images to ECR and update Helm tags in Git.',
        result: 'Argo CD deploys what Git says' },
      { tag: 'Infrastructure as code',
        title: "One-shot Terraform delivery into a client's AWS account",
        text: 'Led the design of Terraform that provisions a full application environment: VPC with public and private subnets, private EC2, load balancer and bastion host.',
        result: 'Repeatable, with tightly scoped access' }
    ]
  },

  /* ---------- Blog: the posts themselves come from Medium ----------
     Run "node build.js" after you publish a new post. Medium shares only your 10 newest posts. */
  blog: {
    command: '$ tail -f blog.log',
    heading: 'What I write about',
    text: 'Step-by-step guides from real work: monitoring, backups, Airflow and Kubernetes.',
    mediumUsername: 'MadhavPrajapati',
    profileUrl: 'https://medium.com/@MadhavPrajapati',
    allButton: 'Read all posts on Medium',
    show: 6                              // how many posts to show
  },

  /* ---------- Experience: newest first ---------- */
  experience: {
    command: '$ git log --career',
    heading: 'Where I have worked',
    text: 'Nearly three years of production DevOps, from client infrastructure delivery to owning a full platform.',
    items: [
      { when: 'Oct 2024 to present', title: 'DevOps Engineer, Buyogo',
        text: 'Platform engineering on AWS EKS, the LGTM observability stack, Jenkins CI/CD as code.' },
      { when: 'Mar 2024 to Oct 2024', title: 'DevOps Engineer, WalkOver',
        text: "Terraform delivery into a client's own AWS account, secure VPC design, Kubernetes deployments." },
      { when: '2020 to 2024', title: 'B.Tech, Information Technology',
        text: 'Indira Gandhi Engineering College, Sagar.' }
    ]
  },

  /* ---------- Bottom of the page ---------- */
  contact: {
    command: '$ ping madhav',
    heading: 'Need a platform that just works?',
    text: "I'm happy to talk about roles, projects or a problem you are stuck on.",
    emailButton: 'Send an email'
  },
  footer: 'Built by Madhav Prajapati. Diagrams marked as samples are illustrations, not live systems.'
};
