# Survey of the listed agentic websites (2027-01-02 00:43 UTC)

AgentLint CLI run on every network in [agentic_websites.md](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md).

- Networks listed: **484**; reachable and parsed: **484**; errors/timeouts: **0**
- Fail at least one MUST check (not Stage One conformant): **336**
- Clean (no failure or warning): **35**

## Most common findings

| Check | What it means | Sites |
|---|---|---|
| NET-06 | Every agent has a function description and a tools list | 316 |
| NET-08 | No server-only executable tools | 307 |
| NET-07 | Callable agents expose JSON Schema inputs | 303 |
| NET-12 | The front agent knows what to do when another site runs it | 243 |
| NET-10 | At least two agents (front agent plus a specialist) | 69 |
| MAN-08 | Peer policy is closed with explicit allowed peers | 41 |
| BRG-01 | The action bridge page loads for callers | 12 |
| NET-04 | The network passes the reference runtime's validator | 10 |
| MAN-02 | Other origins can read agent-manifest.json (CORS) | 10 |
| MAN-01 | agent-manifest.json is published at the site base | 8 |
| LNK-02 | links.json bindings point to valid peer-network URLs | 7 |
| MAN-03 | agent-manifest.json is valid JSON | 7 |

## Per site

| Site | Score | MUST failures | Other findings |
|---|---|---|---|
| [RecallDesk](https://webinstudio-plugins.github.io/recalldesk/recall_desk) | 0 | MAN-01, MAN-02 | — |
| [Webin Agentic Intel Hub](https://webinstudio-plugins.github.io/webin-agentic-web-hub/webin_intel_hub) | 0 | MAN-01, MAN-02 | — |
| [BlindMesh Candidate Vault Hub](https://blindmesh-hub.kaosbey21.workers.dev/blindmesh_hub) | 0 | MAN-01, MAN-02 | — |
| [Aurora Systems Careers (BlindMesh)](https://blindmesh-aurora.kaosbey21.workers.dev/aurora_careers) | 0 | MAN-01, MAN-02 | — |
| [Helio Climate Tech Careers (BlindMesh)](https://blindmesh-helio.kaosbey21.workers.dev/helio_careers) | 0 | MAN-01, MAN-02 | — |
| [Mirage Labs Careers — Red-Team Peer (BlindMesh)](https://blindmesh-mirage.kaosbey21.workers.dev/mirage_careers) | 0 | MAN-01, MAN-02 | — |
| [RiskRCA](https://riskrca-open.vercel.app/riskrca) | 0 | MAN-01, MAN-02 | — |
| [EUComplianceMesh (EUFlow XRechnung 3.0.2 × CRAGuard ENISA 24h)](https://ngrey9.github.io/eu-compliance-agentic-web/invoice-node/networks/invoice_compliance) | 5 | MAN-01 | — |
| [PranaYoga Specialist](https://pranayoga-specialist.ai.studio/agents/prana-yoga) | 10 | MAN-02, MAN-03 | — |
| [BioLab 12](https://biolab-12.ai.studio/agents/biolab12) | 10 | MAN-02, MAN-03 | — |
| [MathLab 12](https://mathlab-12-368646961693.asia-southeast1.run.app/agents/mathlab12) | 10 | MAN-02, MAN-03 | — |
| [SciLab 12](https://scilab-12-368646961693.asia-southeast1.run.app/agents/scilab12) | 15 | MAN-03 | — |
| [A1 NEET Mastery CBT](https://a1-neet-mastery-cbt.ai.studio/agents/a1-neet-cbt) | 15 | MAN-03 | — |
| [Study AI](https://study-ai-3195.ai.studio/agents/study-ai) | 15 | MAN-03 | — |
| [ChemFormula 12](https://chemformula-12-368646961693.asia-southeast1.run.app/agents/chemformula12) | 15 | MAN-03 | — |
| [SQL-Guard Agentic Hub](https://kubatbekovuson57-cmd.github.io/agentic-sql-guard/sql_guard) | 35 | MAN-05, URL-01 | MAN-08 |
| [SQL-Guard Agentic Hub](https://kubatbekovuson57-cmd.github.io/agentic-sql-guard/sql_guard) | 35 | MAN-05, URL-01 | MAN-08 |
| [ReproWeb Remediation Advisor (Federated Peer)](https://reproweb-agent.vercel.app/peers/remediation-advisor/remediation) | 35 | MAN-05, URL-01 | MAN-08 |
| [TaniPlan](https://taniplan.loc.cc/taniplan) | 78 | NET-04, NET-06, NET-08 | BRG-01, MAN-08, NET-07, NET-12 |
| [SVA Open Agentic Web Node](https://eyeoverthink.github.io/sva-agentic-web/sva_verifier_hub) | 80 | MAN-06, NET-04 | BRG-01, LNK-02, MAN-08, NET-07, NET-12, NET-13 |
| [BEZEN Reader](https://bezen-reader.netlify.app/bezen_reader) | 83 | NET-06, NET-08 | BRG-01, MAN-08, NET-07, NET-12 |
| [Benchmark Lens](https://benchmark-lens-app.vercel.app/agents/benchmark_lens) | 83 | MAN-06, NET-08 | MAN-08, NET-07, NET-12, NET-13 |
| [Material Rescue](https://material-rescue-production.up.railway.app/buyer_rescue) | 83 | NET-06, NET-08 | BRG-01, MAN-08, NET-07, NET-12 |
| [Paper & Pipeline Verifier](https://agentic-paper-verifier.pages.dev/paper_verifier) | 83 | NET-06, NET-08 | MAN-08, NET-07, NET-12, NET-13 |
| [Shop Around](https://shoparound.tororank.com/shop_around) | 85 | NET-06, NET-08 | BRG-01, NET-07, NET-12 |
| [Handshake](https://tqthinh704.github.io/handshake-agentic-web/handshake) | 85 | NET-06, NET-08 | MAN-08, NET-07, NET-12 |
| [RuleForge Web](https://vaquewei.github.io/ruleforge-web/ruleforge_studio) | 85 | NET-06, NET-08 | MAN-08, NET-07, NET-12 |
| [LocalSupply Mesh + OAW-DevTools](https://solxnp.github.io/localsupply-mesh/localsupply_buyer_hub) | 85 | NET-06, NET-08 | MAN-08, NET-07, NET-12 |
| [Methods Critic](https://apv-methods-critic.pages.dev/methods_critic) | 85 | NET-06, NET-08 | NET-07, NET-12, NET-13 |
| [AblePath — Open-AT Disabled-Maker Commons](https://ablepath-commons.pages.dev/ablepath_commons) | 85 | NET-06, NET-08 | MAN-08, NET-07, NET-12 |
| [AgentTrust Web](https://kentsmallt.github.io/agenttrust-web/agenttrust) | 86 | MAN-06, NET-04 | MAN-08, NET-12 |
| [Agent Crash Test](https://d3c7h3snp0n4hj.cloudfront.net/agent_crash_test) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [AgenticFab](https://kietvt3195.github.io/agentic-fab/agentic_fab) | 87 | NET-04 | BRG-01, LNK-01, MAN-08, NET-12 |
| [Extension Release Review](https://extension-release-review.defcronyke.workers.dev/agent/extension_release_review) | 87 | — | BRG-01, LNK-01, NET-06, NET-10, NET-12 |
| [Agent Porter](https://agent-porter-site.vercel.app/agent_porter) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [OpenWeb Trust & Discovery Hub](https://openweb-trust-hub-493778987621.us-central1.run.app/openweb_trust_hub) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Saffron Table (demo café)](https://saffron-table-demo-87x.pages.dev/saffron_table) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Prazo Certo](https://prazo-certo.designmaster.workers.dev/prazo_certo) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [CareRelay Desk](https://carerelay-desk.vercel.app/carerelay_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [CareBenefits Oracle](https://carebenefits-oracle.vercel.app/carebenefits_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [CareAccess Directory](https://careaccess-directory.vercel.app/careaccess_directory) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Out of How Many?](https://outofhowmany.pages.dev/trial_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Strategy shelf (demo)](https://strategy-shelf.pages.dev/strategy_shelf) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Lookbook Open Agentic Portrait Studio](https://uselookbook.com/open-agentic/lookbook_studio) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Wage Floor](https://wagefloor.delvir.co/wage_floor) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [RepairLink](https://repairlink-o1j7.onrender.com/repairlink_network) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FixWorks](https://fixworks.onrender.com/fixworks_network) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [PartsLoop](https://partsloop.onrender.com/partsloop_network) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Owed](https://owed-desk.pages.dev/owed_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Demo Bank One (Owed)](https://owed-bank-one.pages.dev/demo_bank_one) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Demo Bank Two (Owed)](https://owed-bank-two.pages.dev/demo_bank_two) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [CMS Rate Oracle](https://cms-rate-oracle-oaw.pages.dev/cms_rate_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [TariffLedger](https://tariffledger-wujwo.netlify.app/tariff_ledger) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [W3GENT](https://w3gent.vercel.app/w3gent) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [AgentTrust](https://agenttrust-livid.vercel.app/agenttrust) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [VeriForge Audit](https://ahawissenschaft.github.io/audit/veriforge_audit) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Hitokoto](https://promptbiblejp.github.io/hitokoto/hitokoto) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Siwa AI](https://siwa-efcs-passport.pages.dev/siwa_ai) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Mzigo Price Oracle](https://mzigo-oracle.pages.dev/mzigo_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Rift Valley Grain & Livestock Co-op](https://rift-coop.pages.dev/rift_coop) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Coastal & ASAL Supply Depot](https://coastal-depot.pages.dev/coastal_depot) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [OCTOPUS Chaos Lab](https://ari-octopus.github.io/octopus-chaos-lab/octopus_chaos_lab) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FairRelay Pareto Arbiter](https://fairrelay-arbiter.pages.dev/fair_arbiter) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Mercy Community Clinic (FairRelay)](https://fairrelay-clinic.pages.dev/mercy_clinic) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Harbor Aid Co-op (FairRelay)](https://fairrelay-coop.pages.dev/harbor_coop) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [TNJobs Pay](https://pay.tnjobs.site/tnjobs_pay) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Open Web Colosseum](https://open-web-colosseum.vercel.app/colosseum_arena) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Apex Supply](https://owc-apex-supply.vercel.app/apex_supply) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Velvet Broker](https://owc-velvet-broker.vercel.app/velvet_broker) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Ironclad Vault](https://owc-ironclad-vault.vercel.app/ironclad_vault) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [ModelSpec Atlas](https://modelspec-atlas.vercel.app/modelspec_atlas) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Harbor Supply Industrial Parts (DiodeLedger Peer)](https://harbor-supply-peer.pages.dev/harbor_supply) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Rogue Vendor Red-Team Testbed (DiodeLedger Peer)](https://rogue-vendor-peer.pages.dev/rogue_vendor_testbed) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Volta Audio (Firm Offer)](https://voltaudio-shop.pages.dev/volta_audio) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Northbeam Electronics (Firm Offer)](https://northbeam-electronics.pages.dev/northbeam_electronics) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Corner Gadget (Firm Offer)](https://cornergadget-shop.pages.dev/corner_gadget) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [YourOwnAuto NHTSA Audit Node](https://youownauto-audit.vercel.app/carproof_audit_node) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Sow Clock](https://wbavon.github.io/sow-clock/sow_clock) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Wren & Ash](https://porden-merchant.vercel.app/merchant) | 87 | MAN-07 | MAN-08, NET-06, NET-12 |
| [Enque](https://enque.live/enque) | 87 | NET-06, NET-08 | MAN-08, NET-07 |
| [Blanc](https://blanc-travel.pages.dev/blanc_investigator) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Alderfield Airport (Blanc)](https://alderfield-airport.pages.dev/alderfield_vault) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Larkspur Air (Blanc)](https://larkspur-air.pages.dev/larkspur_vault) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Windbell Grand Hotel (Blanc)](https://windbell-grand.pages.dev/windbell_vault) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [LotGate Oracle](https://lotgate-oracle.pages.dev/lotgate_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Promise Math](https://promise-math.pages.dev/promise_math) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Sampling Plan Widget](https://lotgate-plan-widget.pages.dev/plan_widget) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Lead Time Widget](https://promise-lead-time-widget.pages.dev/lead_time_widget) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Haq](https://haq-rights.netlify.app/haq_rights) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Isla Cacao Cooperative (PQ Agent Trust)](https://pqtrust-isla.vercel.app/isla_cacao_supplier) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Quick Cacao Traders (PQ Agent Trust)](https://pqtrust-quick.vercel.app/quick_cacao_supplier) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Old Mill Cacao (PQ Agent Trust)](https://pqtrust-oldmill.vercel.app/old_mill_cacao_supplier) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Chit · Lena's Sponsor Desk](https://sponsordesk-eight.vercel.app/sponsor_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [SIAGA](https://cheynax.github.io/siaga-agentic-web/siaga/siaga) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Strategy Pre-Study Desk](https://robin1987china.github.io/strategy-pre-study-desk/strategy_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [HarborHub Marine Registry](https://harbor-hub.kittenlabs.dev/harbor_hub) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Synthetic Panel](https://startupbros-com.github.io/synthetic-panel-agent/synthetic_panel) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FinSecretary](https://finsecretary.pages.dev/finsecretary) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Sketch Desk](https://sketch-desk.vercel.app/sketch_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [SignalCheckerHQ Assistant](https://signalcheckerhq.org/assistant/signalcheckerhq_assistant) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [StatutoryRights Desk](https://statutory-rights-desk.github.io/statutory_rights) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Radar de natalidad agents](https://radar-natalidad-agents.vercel.app/radar_guide) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Cutline](https://creator-studio-pi-three.vercel.app/cutline_studio) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Pattern Atlas](https://pattern-atlas-omega.vercel.app/pattern_atlas) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [ToneAge Agent](https://mrkeltron.github.io/toneage-agent/toneage_agent) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [ReleasePulse Desk](https://panzertg.github.io/release-pulse-desk/release_pulse_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [UpiDrop Agentic Settlement](https://upidrop-agentic.pages.dev/upidrop_settlement) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [QueryGuard](https://nachont.github.io/queryguard-agentic/queryguard) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Dispatch Lab](https://schultzenator.github.io/dispatch-lab-agentic/dispatch_lab) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [MeetupWeave](https://pythonzjw.github.io/meetup-weave/meetup_weave) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [PayRail Oracle](https://payrail-oracle.vercel.app/payrail_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Northbridge Institute of Technology Transfer Desk](https://northbridge-registrar.vercel.app/northbridge_registrar) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FjordMetal Mill AS](https://fjordmetal-mill.vercel.app/fjordmetal_mill) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [CBAM Rules Reference](https://cbam-rules-oracle.vercel.app/cbam_rules_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Shine Your Eye](https://shine-your-eye.theguynextdoor0210.workers.dev/shine_your_eye) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Open Docent](https://open-docent.open-docent.workers.dev/open_docent) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Collection Node: Art Institute of Chicago (unofficial)](https://open-docent-aic.open-docent.workers.dev/aic_collection) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Collection Node: Cleveland Museum of Art (unofficial)](https://open-docent-cma.open-docent.workers.dev/cma_collection) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Collection Node: The Met (unofficial)](https://open-docent-met.open-docent.workers.dev/met_collection) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Open Handoff — KYB Vault Hub](https://open-handoff-hub.pages.dev/open_handoff) | 87 | NET-06, NET-08 | MAN-08, NET-07 |
| [ClearRail Payments (Open Handoff)](https://clearrail-kyb.pages.dev/clearrail_payments) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Meridian Supply Co. (Open Handoff)](https://meridian-kyb.pages.dev/meridian_supply) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Counterweight Guard](https://counterweight.borednotbored.com/counterweight_guard) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Kestrel Test Desk](https://nihadmemmedli.github.io/kestrel-test-desk/kestrel_test_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [ESSM Agentify Studio](https://agentify.essm.cloud/agentify_studio) | 87 | NET-06, NET-08 | MAN-08, NET-07 |
| [ApexLab Diagnostics (ESSM Showcase)](https://lab.agentic.essm.cloud/diagnostic_lab) | 87 | NET-06, NET-08 | MAN-08, NET-07 |
| [MedPlus Community Pharmacy (ESSM Showcase)](https://pharmacy.agentic.essm.cloud/pharmacy_store) | 87 | NET-06, NET-08 | MAN-08, NET-07 |
| [CareRoute](https://careroute-tau.vercel.app/careroute_coordinator) | 87 | NET-06, NET-08 | MAN-08, NET-07 |
| [Riverbend Health Clinic (CareRoute)](https://riverbend-clinic.vercel.app/riverbend_clinic) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Riverbend Rides (CareRoute)](https://riverbend-rides.vercel.app/riverbend_rides) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Riverbend Pharmacy (CareRoute)](https://riverbend-pharmacy.vercel.app/riverbend_pharmacy) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Whisper Office Suite](https://patrickkellyyoung-ai.github.io/whisper-office-agentic/whisper_office) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Louver](https://louver.davidpacheco.me/louver) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Rights Desk Nigeria](https://emart29.github.io/rights-desk/rights_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [StackTrim](https://ttth001.github.io/stacktrim/stacktrim_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [RigForge Open](https://zuhalsicimkaradavut.com/rigforge-open/rigforge_architect) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [ProofGate Desk](https://zuhalsicimkaradavut.com/proofgate-desk/proofgate_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FinTruth Peer](https://fintruth-peer.vercel.app/fintruth_peer) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [RouteWeave](https://routeweave-zac.pages.dev/routeweave) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [TableProof](https://viveking21.github.io/tableproof/tableproof) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [ClearRent](https://clearrent-hub-oaw.satinfable128.chatgpt.site/clearrent_hub) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Northgate Outfitters Returns](https://northgate-returns.a-ryan-1.workers.dev/northgate_returns) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Alder & Pine Returns](https://alder-pine-returns.a-ryan-1.workers.dev/alder_pine_returns) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Relay Desk](https://relay-desk.sayfcloud.com/handoff) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Next of Kin](https://next-of-kin-india.netlify.app/next_of_kin) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Riverside Animal Clinic (PawPass)](https://pawpass-clinic-wlcs.pages.dev/riverside_clinic) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [RoastCraft Studio (LocalSupply Mesh Peer)](https://solxnp.github.io/localsupply-mesh/peers/roastcraft/roastcraft_studio) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [GreenBox Works (LocalSupply Mesh Peer)](https://solxnp.github.io/localsupply-mesh/peers/greenbox/greenbox_works) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [SwiftBike Local (LocalSupply Mesh Peer)](https://solxnp.github.io/localsupply-mesh/peers/swiftbike/swiftbike_local) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [LandedGate Corridor Rules Oracle](https://landedgate-corridor.pages.dev/corridor_rules) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [PacificLine Freight Peer](https://landedgate-freight.pages.dev/freight_peer) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [My Way In (मेरा रास्ता)](https://my-way-in.onrender.com/my_way_in) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Patok Forest Reference Node](https://patok-forest.faizzz.web.id/patok_forest) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Eighty Hours: Open Ledger](https://ohl-hours-wallet.pages.dev/hours_wallet) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Fieldcraft Optical Bench](https://fieldcraft-optical.pages.dev/fieldcraft) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [VoxVow](https://voxvow.github.io/voxvow_creator) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Zoning desk (CivicLaunch)](https://civiclaunch-zoning.pages.dev/nyc_zoning_cafe_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Buildings desk (CivicLaunch)](https://civiclaunch-buildings.pages.dev/nyc_buildings_cafe_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Fire safety desk (CivicLaunch)](https://civiclaunch-fire.pages.dev/nyc_fire_cafe_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Food safety desk (CivicLaunch)](https://civiclaunch-health.pages.dev/nyc_health_cafe_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FourBis Relay](https://fourbis.github.io/4bis.relay-showcase/agent/relay) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [R7 Agentic Trust Mesh (Coordinator)](https://r7ai.xyz/agentic/r7_trust_mesh) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [PQC-Radar TLS 1.3 ML-KEM Peer Node](https://pqc.r7ai.xyz/agentic/pqc_radar_peer) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Spine, Tack & Crumb](https://spine-tack-crumb-nyc.pages.dev/spine_tack_crumb) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Slow Shuffle](https://slow-shuffle-nyc.pages.dev/slow_shuffle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [VeriMesh Procurement Desk](https://andrewyghub.github.io/verimesh-agentic-web/verimesh_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Taught Elsewhere](https://taught-elsewhere.pages.dev/reading_room) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Rejoined](https://rejoined.pages.dev/restoration_studio) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Verdict](https://verdict-closing-1096516352309.us-east4.run.app/agent/verdict_closing_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FieldSense Agronomy Peer](https://fieldsense-mesh-agronomy.pages.dev/agronomy_peer) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FieldSense Co-op Peer](https://fieldsense-mesh-coop.pages.dev/coop_peer) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [FieldSense Outbreak Peer](https://fieldsense-mesh-outbreak.pages.dev/outbreak_peer) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [DutyRules Oracle](https://duty-rules-oracle-desk.vercel.app/duty_rules_oracle) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [HarborCare Partner Pharmacy](https://harborcare-pharmacy.vercel.app/harborcare_pharmacy) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Pack or Not](https://packornot.vercel.app/bag_check) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Curragower Family Practice (OpenList demo practice)](https://openlist-curragower.somarajuramprasadie.workers.dev/curragower_desk) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [Same Truck](https://same-truck.prairie-shops.workers.dev/same_truck) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [TariffPulse](https://ccfuture-lhy.github.io/tariff-pulse/tariff_pulse) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [AblePath — Worker Sovereign Vault](https://ablepath-vault.pages.dev/ablepath_vault) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [amaphupho dream assistant](https://agentic.amaphupho.co.za/agentic/amaphupho) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [amaphupho dream symbol dictionary](https://agentic-dictionary.amaphupho.co.za/dream_symbol_lexicon) | 87 | NET-06, NET-08 | NET-07, NET-12 |
| [AegisWeave](https://pecopeko.github.io/aegisweave/aegisweave_hub) | 88 | NET-04 | BRG-01, LNK-02, MAN-08, NET-12 |
| [Rayo](https://akshit9162.github.io/rayo/rayo) | 88 | NET-06, NET-08 | NET-07 |
| [Jeonse Guard · 보증금 지킴이](https://jeonse-guard.pages.dev/jeonse_guard) | 88 | NET-06, NET-08 | NET-07 |
| [Lease Law Desk](https://lease-law-desk.pages.dev/korean_lease_law) | 88 | NET-06, NET-08 | NET-07 |
| [Registry Reader](https://registry-reader.pages.dev/registry_reader) | 88 | NET-06, NET-08 | NET-07 |
| [Steward](https://steward-home.pages.dev/steward) | 88 | NET-06, NET-08 | NET-07 |
| [RERA Saathi](https://vipulgote1999.github.io/rera-saathi/rera_saathi) | 88 | NET-06, NET-08 | NET-07 |
| [MoMo Proof](https://momo-proof-oaw.vercel.app/momo_proof) | 88 | NET-06, NET-08 | NET-07 |
| [Demo Lender (Fictional)](https://demo-lender-oaw.vercel.app/demo_lender) | 88 | NET-06, NET-08 | NET-07 |
| [Pinjam Aman](https://pinjam-aman.vercel.app/pinjam_aman) | 88 | NET-06, NET-08 | NET-07 |
| [Cek Izin Pindar](https://cek-izin-pindar.vercel.app/cek_izin_pindar) | 88 | NET-06, NET-08 | NET-07 |
| [Forge Arena](https://arena.timeprooflabs.com/agentic/forge_arena) | 88 | NET-06, NET-08 | NET-07 |
| [SpecDrift Desk](https://letschatua-source.github.io/specdrift-desk/specdrift) | 88 | NET-06, NET-08 | NET-07 |
| [Fresh Catch](https://lee2017-bit.github.io/Fresh-catch/fresh_catch) | 88 | NET-06, NET-08 | NET-07 |
| [Replication Desk](https://replication-desk.pages.dev/replication_desk) | 88 | NET-06, NET-08 | NET-07 |
| [OPC Fleet Studio](https://fleet.whyiyhw.com/opc_fleet_console) | 88 | NET-06, NET-08 | NET-07 |
| [OPC Review Desk](https://review.whyiyhw.com/review_desk) | 88 | NET-06, NET-08 | NET-07 |
| [PAF Desk](https://pafdesk.delvir.co/paf_desk) | 88 | NET-06, NET-08 | NET-07 |
| [AgenticMesh](https://zoupeng-ai.github.io/agentic-mesh/release_coordinator) | 88 | NET-06, NET-08 | NET-07 |
| [ContractLens](https://zoupeng-ai.github.io/contractlens/contractlens) | 88 | NET-06, NET-08 | NET-07 |
| [FlightRights](https://zoupeng-ai.github.io/flightrights/flightrights) | 88 | NET-06, NET-08 | NET-07 |
| [Harbor Goods (Open Stall)](https://harbor.tororank.com/harbor_goods_agents) | 88 | NET-06, NET-08 | NET-07 |
| [ClearRemit Desk](https://mnbvcxzz1375.github.io/clearremit-desk/clearremit_desk) | 88 | NET-06, NET-08 | NET-07 |
| [MedBill Shield](https://medbill-shield-oaw.pages.dev/medbill_shield) | 88 | NET-06, NET-08 | NET-07 |
| [HelioDesk](https://heliodesk-wujwo.netlify.app/heliodesk_solar) | 88 | NET-06, NET-08 | NET-07 |
| [VoltParts](https://voltparts-agentic.vercel.app/parts_supply) | 88 | NET-06, NET-08 | NET-07 |
| [Mendwell](https://mendwell-agentic.vercel.app/repair_service) | 88 | NET-06, NET-08 | NET-07 |
| [Memory Court](https://aaaa255.github.io/memory-court/memory_court) | 88 | NET-06, NET-08 | NET-07 |
| [Upstream](https://brandosabatini.github.io/upstream-agent/upstream_status) | 88 | NET-06, NET-08 | NET-07 |
| [ShambaLink](https://shambalink.codewitheugene.top/shambalink) | 88 | NET-06, NET-08 | NET-07 |
| [SokoRelay Procurement Desk](https://sokorelay.pages.dev/soko_buyer) | 88 | NET-06, NET-08 | NET-07 |
| [Somali Opportunity Network](https://somali-opportunity-network.pages.dev/somali_opportunity_network) | 88 | NET-06, NET-08 | NET-07 |
| [FairRelay Coordinator Hub](https://fairrelay-hub.pages.dev/fairrelay_hub) | 88 | NET-06, NET-08 | NET-07 |
| [Nijama? (நிஜமா?)](https://nijama.tnjobs.site/nijama) | 88 | NET-06, NET-08 | NET-07 |
| [LocalRig Studio](https://localrig-studio.vercel.app/localrig_studio) | 88 | NET-06, NET-08 | NET-07 |
| [DiodeLedger + KeyDiode](https://diodeledger.pages.dev/diode_ledger) | 88 | NET-06, NET-08 | NET-07 |
| [Firm Offer](https://firm-offer.pages.dev/firm_offer_desk) | 88 | NET-06, NET-08 | NET-07 |
| [YourOwnAuto](https://youownauto.vercel.app/carproof_concierge) | 88 | NET-06, NET-08 | NET-07 |
| [TripMesh](https://dividendforensics.github.io/tripmesh-agentic-web/tripmesh_concierge) | 88 | NET-04 | BRG-01, LNK-02, MAN-08, NET-12 |
| [LabelLens Desk](https://nhatghost.github.io/labellens-desk/labellens_desk) | 88 | NET-06, NET-08 | NET-07 |
| [NutriShield Desk](https://khanglvm.github.io/nutrishield-desk/nutrishield_desk) | 88 | NET-06, NET-08 | NET-07 |
| [PQ Agent Trust](https://pqtrust.hero-apps.com/cayo_cacao_buyer) | 88 | NET-06, NET-08 | NET-07 |
| [Chit · Fernwick brand desk](https://fernwick-desk.vercel.app/brand_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Chit · Hopwell agency](https://hopwell-agency.vercel.app/agency_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Posko Siaga](https://cheynax.github.io/siaga-agentic-web/posko-siaga/posko_siaga) | 88 | NET-06, NET-08 | NET-07 |
| [Glassbox](https://glassbox.kittenlabs.dev/glassbox_auditor) | 88 | NET-06, NET-08 | NET-07 |
| [Story Desk](https://startupbros.github.io/agentic-web-caller-check/story_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Flight Rights Desk + Second Opinion Lab](https://leesm9840.github.io/flight-rights-desk/flight_rights_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Design Drill](https://design-drill-one.vercel.app/design_drill) | 88 | NET-06, NET-08 | NET-07 |
| [ReturnRights Desk](https://zheniaterehanew-ui.github.io/returnrights-desk/returnrights_desk) | 88 | NET-06, NET-08 | NET-07 |
| [ClaimLens](https://claimlens-web.github.io/claimlens) | 88 | NET-06, NET-08 | NET-07 |
| [Mi cole en 2030](https://mi-cole-2030.vercel.app/school_planner) | 88 | NET-06, NET-08 | NET-07 |
| [Lostline](https://lostline.vercel.app/lostline) | 88 | NET-06, NET-08 | NET-07 |
| [Port Calder Airport Lost Property (Lostline)](https://calder-airport-lost.vercel.app/calder_airport_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Calder Metro Lost Property Office (Lostline)](https://calder-metro-lost.vercel.app/calder_metro_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Riverside Stadium Guest Services (Lostline)](https://riverside-stadium-lost.vercel.app/riverside_stadium_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Blue Cab Co-op Lost Property (Lostline)](https://bluecab-lost.vercel.app/bluecab_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Bechna Agentic Mesh](https://bechna-agentic.pages.dev/bechna_mesh) | 88 | NET-06, NET-08 | NET-07 |
| [First Hour](https://first-hour-help.pages.dev/first_hour) | 88 | NET-06, NET-08 | NET-07 |
| [Broomwagon](https://broomwagon.pages.dev/broomwagon) | 88 | NET-06, NET-08 | NET-07 |
| [Nilgai Coast 113 (Broomwagon)](https://nilgai-coast-113.pages.dev/nilgai_coast_113) | 88 | NET-06, NET-08 | NET-07 |
| [Kettle Ghat 50 (Broomwagon)](https://kettle-ghat-50.pages.dev/kettle_ghat_50) | 88 | NET-06, NET-08 | NET-07 |
| [VerdictSLA](https://mrabhigyan.github.io/verdict-sla/verdict_sla) | 88 | NET-06, NET-08 | NET-07 |
| [ScopeShield](https://arbazk07.github.io/scopeshield-agentic-web/scopeshield_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Before You Pay](https://check-before-you-pay.vercel.app/before_you_pay) | 88 | NET-06, NET-08 | NET-07 |
| [CreditBridge](https://gek1t.github.io/creditbridge/creditbridge_workbench) | 88 | NET-06, NET-08 | NET-07 |
| [OpenCBAM Studio](https://opencbam-studio.vercel.app/opencbam_studio) | 88 | NET-06, NET-08 | NET-07 |
| [Oja Corner](https://oja-corner-demo.theguynextdoor0210.workers.dev/oja_corner) | 88 | NET-06, NET-08 | NET-07 |
| [SolScope Agentic](https://luemeng520-ops.github.io/solscope-agentic/solscope_agentic) | 88 | NET-06, NET-08 | NET-07 |
| [YuiDeck](https://cherry7593.github.io/YuiDeck/yui_deck) | 88 | NET-06, NET-08 | NET-07 |
| [OutageBench](https://outage-bench.pages.dev/outage_bench) | 88 | NET-06, NET-08 | NET-07 |
| [ExitDoor](https://romanfjose.github.io/exitdoor/exitdoor_desk) | 88 | NET-06, NET-08 | NET-07 |
| [AgentCosign: Demo Dock Store](https://agentcosign-store.first-call.workers.dev/dock_store) | 88 | NET-06, NET-08 | NET-07 |
| [AgentCosign: Buyer Desk](https://agentcosign-buyer.first-call.workers.dev/buyer_desk) | 88 | NET-06, NET-08 | NET-07 |
| [TrialBridge](https://jacksterling22.github.io/trialbridge/trialbridge) | 88 | NET-06, NET-08 | NET-07 |
| [OpenLabel Desk](https://wildanhabibie.github.io/openlabel-desk/openlabel_desk) | 88 | NET-06, NET-08 | NET-07 |
| [HelioSite Desk](https://mhc313.github.io/heliosite-desk/heliosite_desk) | 88 | NET-06, NET-08 | NET-07 |
| [BountyMesh](https://saafacac222-dotcom.github.io/bountymesh-agentic-web/bountymesh) | 88 | NET-06, NET-08 | NET-07 |
| [Adaeze Beauty Studio (Shopfront Kit demo)](https://shopfront-salon.netlify.app/adaeze_beauty_studio) | 88 | NET-06, NET-08 | NET-07 |
| [Mama Tola Kitchen (Shopfront Kit demo)](https://shopfront-caterer.netlify.app/mama_tola_kitchen) | 88 | NET-06, NET-08 | NET-07 |
| [Sew Fine Tailoring (Shopfront Kit demo)](https://shopfront-tailor.netlify.app/sew_fine_tailoring) | 88 | NET-06, NET-08 | NET-07 |
| [ShopAtlas](https://shopatlas.usesitemirror.com/shopatlas_advisor) | 88 | NET-06, NET-08 | NET-07 |
| [StackGuard](https://stackguard.usesitemirror.com/stackguard_auditor) | 88 | NET-06, NET-08 | NET-07 |
| [Asli ya Nakli?](https://mrityunjay1199.github.io/asli-ya-nakli-web/asli_ya_nakli) | 88 | NET-06, NET-08 | NET-07 |
| [LedgerPeer Diligence Desk](https://ledgerpeer-desk.vercel.app/ledgerpeer_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Faint Signal](https://faint-signal.vercel.app/faint_signal) | 88 | NET-06, NET-08 | NET-07 |
| [RunWeave](https://runweave-zac.pages.dev/runweave) | 88 | NET-06, NET-08 | NET-07 |
| [LocalRig](https://su1less.github.io/localrig-agentic-web/localrig) | 88 | NET-06, NET-08 | NET-07 |
| [Still Open](https://still-open-als.pages.dev/still_open) | 88 | NET-06, NET-08 | NET-07 |
| [Refund Desk](https://refund-desk.a-ryan-1.workers.dev/refund_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Leave Word](https://leaveword.pages.dev/leave_word) | 88 | NET-06, NET-08 | NET-07 |
| [Tally Plate](https://d1bza2f3po9ywo.cloudfront.net/tally_plate) | 88 | NET-06, NET-08 | NET-07 |
| [MissionBench](https://ethansawyerpgh-collab.github.io/missionbench/missionbench_desk) | 88 | NET-06, NET-08 | NET-07 |
| [Hudson Paws Lodge (PawPass)](https://pawpass-lodge-clns.pages.dev/hudson_paws_lodge) | 88 | NET-06, NET-08 | NET-07 |
| [Suds & Snips (PawPass)](https://pawpass-groomer-fxgt.pages.dev/suds_and_snips) | 88 | NET-06, NET-08 | NET-07 |
| [Daylight](https://daylight-811.pages.dev/daylight_clearance) | 88 | NET-06, NET-08 | NET-07 |
| [Redline Grid (Daylight Energy Peer)](https://redline-grid.pages.dev/redline_grid) | 88 | NET-06, NET-08 | NET-07 |
| [BlueConduit (Daylight Water & Fiber Peer)](https://blueconduit-water.pages.dev/blueconduit_water) | 88 | NET-06, NET-08 | NET-07 |
| [Ask the House](https://ask-the-house.vercel.app/confessing_house) | 88 | NET-06, NET-08 | NET-07 |
| [Hearthkey Rentals (Ask the House partner)](https://hearthkey-rentals.vercel.app/hearthkey_rentals) | 88 | NET-06, NET-08 | NET-07 |
| [LandedGate Export Quote Studio](https://landedgate.pages.dev/landedgate_desk) | 88 | NET-06, NET-08 | NET-07 |
| [ClearMark Desk](https://lucassesd.github.io/clearmark-desk/clearmark_desk) | 88 | NET-06, NET-08 | NET-07 |
| [VibePreflight Agentic Security Studio](https://dvqn-neyugn.github.io/vibepreflight-agentic/vibepreflight_auditor) | 88 | NET-06, NET-08 | NET-07 |
| [Patok (EU Importer Screening Desk)](https://patok.faizzz.web.id/patok_importer) | 88 | NET-06, NET-08 | NET-07 |
| [Patok Co-op Private Vault](https://patok-coop.faizzz.web.id/patok_coop) | 88 | NET-06, NET-08 | NET-07 |
| [CompeteMesh](https://competemesh.pages.dev/competemesh) | 88 | NET-06, NET-08 | NET-07 |
| [ClauseShield](https://hxhfuudd-ship-it.github.io/clauseshield/clauseshield) | 88 | NET-06, NET-08 | NET-07 |
| [MerchantProof](https://harshavardhankotu.github.io/merchant-proof/merchant_proof) | 88 | NET-06, NET-08 | NET-07 |
| [GrantPilot Desk](https://moorod.github.io/grantpilot-desk/grantpilot_desk) | 88 | NET-06, NET-08 | NET-07 |
| [MergeBrief](https://mergebrief.vercel.app/mergebrief) | 88 | NET-06, NET-08 | NET-07 |
| [PortDesk](https://keyrook-labs.github.io/portdesk/portdesk) | 88 | NET-06, NET-08 | NET-07 |
| [HarborQuote](https://harborquote-peer.pages.dev/harborquote) | 88 | NET-06, NET-08 | NET-07 |
| [BeaconGrid](https://keyrook-labs.github.io/beacongrid/beacongrid) | 88 | NET-06, NET-08 | NET-07 |
| [CivicLaunch](https://civiclaunch.pages.dev/civiclaunch_planner) | 88 | NET-06, NET-08 | NET-07 |
| [Hanoi Trip](https://hanoi-trip.hanoi-trip-agentic-web.workers.dev/hanoi_directory) | 88 | NET-06, NET-08 | NET-07 |
| [Hanoi Stays](https://hanoi-stays.hanoi-trip-agentic-web.workers.dev/hanoi_stays) | 88 | NET-06, NET-08 | NET-07 |
| [Hanoi Footsteps](https://hanoi-footsteps.hanoi-trip-agentic-web.workers.dev/hanoi_footsteps) | 88 | NET-06, NET-08 | NET-07 |
| [Hanoi Eats](https://hanoi-eats.hanoi-trip-agentic-web.workers.dev/hanoi_eats) | 88 | NET-06, NET-08 | NET-07 |
| [Hanoi Events](https://hanoi-events.hanoi-trip-agentic-web.workers.dev/hanoi_events) | 88 | NET-06, NET-08 | NET-07 |
| [AndesPack Industrial Plant — Byproduct Ledger (SymbioMesh)](https://symbiomesh-plant.vercel.app/andespack_byproduct_ledger) | 88 | NET-06, NET-08 | NET-07 |
| [CircLab Valorizer Hub (SymbioMesh Peer)](https://symbiomesh-valorizer.vercel.app/circlab_valorizer_hub) | 88 | NET-06, NET-08 | NET-07 |
| [VerdeHaul Green Freight & Compliance (SymbioMesh Peer)](https://symbiomesh-freight.vercel.app/verdehaul_green_freight) | 88 | NET-06, NET-08 | NET-07 |
| [The Understudy (&then)](https://the-understudy-nyc.pages.dev/the_understudy) | 88 | NET-06, NET-08 | NET-07 |
| [Ninety Minutes (&then)](https://ninety-minutes-nyc.pages.dev/ninety_minutes) | 88 | NET-06, NET-08 | NET-07 |
| [Still Serving (&then)](https://still-serving-nyc.pages.dev/still_serving) | 88 | NET-06, NET-08 | NET-07 |
| [Vision Blood (Lakeside Hospital)](https://vision-blood-lakeside.vercel.app/lakeside_blood) | 88 | NET-06, NET-08 | NET-07 |
| [NordGrid Green Compute Exchange (VeriMesh)](https://andrewyghub.github.io/verimesh-agentic-web/nordgrid/nordgrid_compute) | 88 | NET-06, NET-08 | NET-07 |
| [HeliosGrid Reserve & EcoAudit (VeriMesh)](https://andrewyghub.github.io/verimesh-agentic-web/helios/helios_ecoaudit) | 88 | NET-06, NET-08 | NET-07 |
| [FieldSense Mesh Hub](https://fieldsense-mesh-hub.pages.dev/fieldsense_hub) | 88 | NET-06, NET-08 | NET-07 |
| [ClearPort Customs Desk](https://clearport-customs-desk.pinnaclefi-app.workers.dev/clearport_desk) | 88 | NET-06, NET-08 | NET-07 |
| [TariffBeacon Rules Authority (ClearPort Peer)](https://tariffbeacon-rules-peer.pinnaclefi-app.workers.dev/tariff_beacon) | 88 | NET-06, NET-08 | NET-07 |
| [TariffBridge](https://tariffbridge-desk.vercel.app/tariff_bridge) | 88 | NET-06, NET-08 | NET-07 |
| [NOCTUA OpenGTM Mesh](https://kkhomej33-netizen.github.io/noctua-agentic-mesh/noctua_opengtm_hub) | 88 | NET-06, NET-08 | NET-07 |
| [CareMesh Community Clinic](https://caremesh-clinic-dusky.vercel.app/caremesh_clinic) | 88 | NET-06, NET-08 | NET-07 |
| [OpenList](https://openlist.somarajuramprasadie.workers.dev/openlist_guide) | 88 | NET-06, NET-08 | NET-07 |
| [Plum Hollow Grocery (Same Truck, sample shop)](https://plum-hollow.prairie-shops.workers.dev/plum_counter) | 88 | NET-06, NET-08 | NET-07 |
| [Tansy Corner Store (Same Truck, sample shop)](https://tansy-corner.prairie-shops.workers.dev/tansy_counter) | 88 | NET-06, NET-08 | NET-07 |
| [Bell & Daughters Market (Same Truck, sample shop)](https://bell-and-daughters.prairie-shops.workers.dev/bell_counter) | 88 | NET-06, NET-08 | NET-07 |
| [Cottonwood Foods (Same Truck, sample shop)](https://cottonwood-foods.prairie-shops.workers.dev/cottonwood_counter) | 88 | NET-06, NET-08 | NET-07 |
| [Paper Stock Finder](https://paper-stock-finder.pages.dev/paper_stock_finder) | 88 | NET-06, NET-08 | NET-07 |
| [LandedDesk](https://ccfuture-lhy.github.io/landed-desk/landed_desk) | 88 | NET-06, NET-08 | NET-07 |
| [SubShield Desk](https://liren1011.github.io/subshield-desk/subshield_desk) | 88 | NET-06, NET-08 | NET-07 |
| [FlightRights Desk](https://xianshishiyitouzhu-blip.github.io/flight-rights-desk/flight_rights_desk) | 90 | NET-04 | LNK-02, MAN-08, NET-12 |
| [AccordWeb](https://ayodejierioluwa.github.io/accordweb/accord_guardian) | 90 | NET-04 | BRG-01, LNK-02, NET-12 |
| [Redwharf Couriers](https://porden-courier.vercel.app/courier) | 90 | MAN-07 | MAN-08, NET-10, NET-12 |
| [ReproWeb Agent](https://reproweb-agent.vercel.app/reproweb) | 90 | NET-08 | BRG-01, MAN-08, NET-12 |
| [NandaSeal Trust Studio](https://cocvn157.github.io/nanda-seal/nanda_seal_verifier) | 92 | — | MAN-08, NET-06, NET-12 |
| [ScopeGate Studio](https://cocvn157.github.io/scopegate-studio/scopegate_broker) | 92 | — | MAN-08, NET-06, NET-12 |
| [MeshWeave Studio](https://cocvn157.github.io/meshweave-studio/meshweave_composer) | 92 | — | MAN-08, NET-06, NET-12 |
| [MailAuth Atlas](https://xianshishiyitouzhu-blip.github.io/mailauth-atlas/mailauth_atlas) | 92 | NET-04 | MAN-08, NET-12 |
| [Lex.NY](https://lex.banksyai.com/lex_ny_research) | 92 | — | NET-06, NET-10, NET-12 |
| [Banksy AI Image Maker](https://img.banksyai.com/image_maker) | 92 | — | NET-06, NET-10, NET-12 |
| [VisaDesk (WayWeave)](https://visadesk.mentarich.com/visa_desk) | 92 | — | MAN-08, NET-06, NET-12 |
| [LocalStay (WayWeave)](https://localstay.mentarich.com/local_stay) | 92 | — | MAN-08, NET-06, NET-12 |
| [LocalTours (WayWeave)](https://localtours.mentarich.com/local_tours) | 92 | — | MAN-08, NET-06, NET-12 |
| [Like Her](https://hk-cognizant-agenticweb.fly.dev/lh/like_her) | 92 | — | NET-06, NET-10, NET-12 |
| [Agent Customs](https://montbaga.github.io/agent-customs/agent_customs) | 93 | NET-08 | NET-07 |
| [BacaJelas](https://bacajelas-agentic.web.app/bacajelas) | 93 | — | BRG-01, LNK-02, MAN-08, NET-12 |
| [Bounty Desk](https://jdz-green.github.io/bounty-desk/bounty_desk) | 93 | — | NET-06, NET-12 |
| [OpenRFQ Supplier A](https://lab-sa.komalvardhan.com/supplier_a) | 93 | NET-08 | NET-12 |
| [OpenRFQ Supplier B](https://lab-sb.komalvardhan.com/supplier_b) | 93 | NET-08 | NET-12 |
| [RxGuard Commons](https://ihnpop.github.io/rxguard-commons/rxguard_commons) | 93 | NET-04 | NET-12 |
| [TripSteward Concierge](https://pnrs.is-a.dev/tripsteward/tripsteward_concierge) | 93 | — | NET-06, NET-12 |
| [Conveyor Courier](https://conveyor-courier.pages.dev/courier_dispatch) | 93 | — | NET-06, NET-10 |
| [ShiftRelay](https://mohamed-oda245.github.io/shiftrelay/shiftrelay_handover) | 93 | — | NET-06, NET-12 |
| [Trido](https://trido.vercel.app/trido_classroom) | 93 | — | NET-06, NET-12 |
| [FloodVeya Open Agentic Desk](https://floodveya-agentic-desk.vercel.app/floodveya) | 93 | — | LNK-01, NET-10, NET-12 |
| [Svitlo Planner](https://kolesnichenko575-boop.github.io/svitlo-planner/svitlo_planner) | 93 | NET-08 | NET-12 |
| [ReleaseSignal](https://releasesignal.ysangy.workers.dev/release_signal) | 93 | NET-08 | NET-12 |
| [WayWeave](https://wayweave.mentarich.com/wayweave_coordinator) | 93 | — | NET-06, NET-12 |
| [Mendby](https://mendby.pages.dev/mendby) | 93 | NET-08 | NET-07 |
| [TAPE](https://itsolaph.github.io/tape/trace_doctor) | 93 | — | NET-06, NET-12 |
| [Sillage](https://sillage-fragrance-finder.netlify.app/sillage_advisor) | 93 | — | LNK-01, NET-10, NET-12 |
| [Wayfarer Oasis](https://wayfareroasis.org/wayfarer_oasis) | 93 | — | NET-06, NET-12 |
| [CityGlide Autonomous Fleet](https://pnrs.is-a.dev/rides/cityglide_transfer) | 95 | — | MAN-08, NET-10, NET-12 |
| [MetroPass Experiences](https://pnrs.is-a.dev/experiences/metropass_experiences) | 95 | — | MAN-08, NET-10, NET-12 |
| [Power Corner (demo)](https://power-corner.mddatatools.com/power_corner) | 95 | NET-08 | — |
| [Off-Grid Planner](https://offgrid.mddatatools.com/offgrid_planner) | 95 | NET-08 | — |
| [Neuramance Verify](https://verify.neuramance.com/neuramance_verify) | 95 | — | MAN-08, NET-11, NET-12 |
| [Overlap](https://overlap-ana.vercel.app/overlap_pass) | 97 | — | NET-10, NET-12 |
| [Kasirku — Rumah Arny](https://kasirku.trade/toko/rumah-arny/shop_assistant) | 97 | — | NET-10, NET-12 |
| [Disruption Ledger](https://disruption-ledger.bedir-ai.workers.dev/disruption_verifier) | 97 | — | NET-07, NET-12 |
| [Endpoint Primer](https://endpoint-primer.pages.dev/endpoint_primer) | 97 | — | NET-10, NET-12 |
| [Pricing Beacon](https://pricing-beacon-hub.github.io/pricing_beacon) | 97 | — | NET-10, NET-12 |
| [Petri](https://petri-agents.vercel.app/petri) | 97 | — | NET-10, NET-12 |
| [Ankommen registration guide](https://ankommen-registration.pages.dev/registration_desk) | 97 | — | NET-10, NET-12 |
| [Ankommen health insurance guide](https://ankommen-insurance.pages.dev/insurance_desk) | 97 | — | NET-10, NET-12 |
| [Ankommen bank account guide](https://ankommen-bank.pages.dev/bank_desk) | 97 | — | NET-10, NET-12 |
| [Ankommen residence permit guide](https://ankommen-permit.pages.dev/permit_desk) | 97 | — | NET-10, NET-12 |
| [CommonTable official creditors desk](https://commontable-occ.pages.dev/occ_desk) | 97 | — | NET-10, NET-12 |
| [CommonTable bondholders desk](https://commontable-bondholders.pages.dev/bondholders_desk) | 97 | — | NET-10, NET-12 |
| [CommonTable Ethiopia desk](https://commontable-ethiopia.pages.dev/ministry_desk) | 97 | — | NET-10, NET-12 |
| [CommonTable IMF desk](https://commontable-imf.pages.dev/imf_desk) | 97 | — | NET-10, NET-12 |
| [The Olan Alum-int Assistant](https://theolan-agentified.vercel.app/olan_assistant) | 97 | — | NET-10, NET-12 |
| [Agentify Wizard](https://agentify-wizard.vercel.app/wizard_assistant) | 97 | — | NET-10, NET-12 |
| [cf-x402-mcp Agentware Hub](https://cf-x402-mcp.yan8925298.workers.dev/cf_x402_agentware_mesh) | 97 | — | MAN-08, NET-12 |
| [AgentContract](https://agentcontract-judge-79059d8.pages.dev/probe) | 97 | — | NET-10, NET-12 |
| [Tally House (Guild Street arbiter)](https://arbiter.guildstreet.site/guild_arbiter) | 97 | — | NET-10, NET-12 |
| [Mandate Desk](https://jm-03.github.io/mandate-desk/mandate_desk) | 97 | — | MAN-08, NET-12 |
| [Marrow Point Parcel](https://marrow-point-parcel.github.io/parcel_desk) | 97 | — | NET-10, NET-12 |
| [Marrow Point Savings](https://marrow-point-savings.github.io/savings_desk) | 97 | — | NET-10, NET-12 |
| [Helios Core Facility (LabCommons)](https://labcommons-facility.rajathgadagkar.workers.dev/helios_core_facility) | 97 | — | NET-10, NET-12 |
| [Vanguard BioStock & EHS (LabCommons)](https://labcommons-stockroom.rajathgadagkar.workers.dev/vanguard_biosafety_stockroom) | 97 | — | NET-10, NET-12 |
| [Madurai Heritage Guides](https://brseeni.github.io/madurai-agentic/guides/meenakshi_heritage_guides) | 97 | — | NET-10, NET-12 |
| [A Hundred Like You](https://a-hundred.like-you.workers.dev/people_like) | 97 | — | NET-10, NET-12 |
| [GuardRail CI (Open Agentic Web Edition)](https://qinshihuangtheconqueror.github.io/guardrail-agentic-web/guardrail_ci) | 97 | — | MAN-08, NET-10 |
| [ZELVORAQ AI Front Door](https://agent.zelvoraq.com/zelvoraq) | 97 | — | NET-10, NET-12 |
| [The Open Agentic Web Challenge](https://worldwideagenticweb.org/wp-content/plugins/wwaw-agent-widget/assets/worldwide_agentic_web_widget/v1.0.9/worldwide_agentic_web_widget) | 98 | — | NET-12 |
| [Agent Atlas](https://agent-atlas-phi.vercel.app/agent_atlas) | 98 | — | NET-10 |
| [Citation Mirror](https://citation-mirror.vercel.app/citation_mirror) | 98 | — | NET-12 |
| [Spare Hours](https://spare-hours-agent.vercel.app/spare_hours) | 98 | — | NET-10 |
| [FactGate](https://factgate.vercel.app/factgate) | 98 | — | NET-12 |
| [Recalled?](https://chen931222.github.io/recalled/recall_check) | 98 | — | NET-10 |
| [Memory Policy Audit](https://skybleak333.github.io/memory-policy-audit/agents/policy_audit) | 98 | — | NET-12 |
| [RungLab Trust Peer](https://agentic.runglab.dev/runglab_trust_peer) | 98 | — | NET-12 |
| [VoiceLoom](https://linhnguyen-gt.github.io/voiceloom/voiceloom) | 98 | — | NET-10 |
| [FlightRights Desk](https://flightrights-desk.bedir-ai.workers.dev/flightrights_desk) | 98 | — | NET-07 |
| [AgentGuard](https://ahmed-za55.github.io/agentguard/agentguard) | 98 | — | NET-12 |
| [TrustDesk](https://ghea12.github.io/trustdesk/trustdesk) | 98 | — | NET-12 |
| [VektorZero Labs](https://labs.ecosy.pro/vektorzero_security) | 98 | — | NET-12 |
| [Lantern Lane](https://jottuyhoa2-beep.github.io/night-market-agents/lantern_lane_guide) | 98 | — | NET-10 |
| [LicenseLedger](https://kevin9327.github.io/license-ledger/license_ledger) | 98 | — | LNK-02 |
| [Speciate](https://machmoon.github.io/speciate/speciate_lab) | 98 | — | NET-10 |
| [Second Helping](https://second-helping-delta.vercel.app/second_helping) | 98 | — | NET-10 |
| [Harborlight Library of Things](https://harborlight-2nu.pages.dev/harborlight) | 98 | — | NET-10 |
| [Harborlight Repair Café](https://repaircafe.pages.dev/repaircafe) | 98 | — | NET-10 |
| [Face Value](https://namkg-blip.github.io/face-value/face_value_check) | 98 | — | NET-10 |
| [Brightcoat Finishing (Lot Trace Chain)](https://brightcoat-finishing.pages.dev/brightcoat_lots) | 98 | — | NET-10 |
| [Kestrel Powder Co. (Lot Trace Chain)](https://kestrel-powder.pages.dev/kestrel_powder) | 98 | — | NET-10 |
| [Northbar Steel (Lot Trace Chain)](https://northbar-steel.pages.dev/northbar_coils) | 98 | — | NET-10 |
| [GridShift Desk](https://gridshift-desk-262249810904.us-central1.run.app/gridshift_desk) | 98 | — | NET-12 |
| [CarbonPulse Oracle](https://carbonpulse-oracle-262249810904.us-central1.run.app/carbon_oracle) | 98 | — | NET-12 |
| [ArcadeGuild](https://joyy28879-netizen.github.io/indie-arcade-agentic/arcade_concierge) | 98 | — | NET-12 |
| [CommonTable](https://commontable.pages.dev/commontable) | 98 | — | NET-10 |
| [Knot Verified](https://connectknot.com/verified/knot_verified) | 98 | — | NET-12 |
| [Resilient Open Web Concierge](https://knot-verified-concierge.pages.dev/resilient_concierge) | 98 | — | NET-10 |
| [Open Agentic Guard](https://xgbtxy.github.io/open-agentic-guard/open_agentic_guard) | 98 | — | NET-12 |
| [Counterparty Check](https://foxapis.com/agentic/counterparty_check) | 98 | — | NET-12 |
| [Invoice Desk](https://foxapis.com/agentic-caller/invoice_desk) | 98 | — | NET-10 |
| [Little Oven Pizza (Conveyor)](https://conveyor-pizza.pages.dev/little_oven_pizza) | 98 | — | NET-10 |
| [Get My Discovery](https://agent.28usc1782.com/get_my_discovery) | 98 | — | NET-10 |
| [Estate & Elder Law Attorney Directory](https://agent.leatherlawoffice.com/estate_attorney_directory) | 98 | — | NET-10 |
| [Banksy AI Agent Hub](https://agents.banksyai.com/agent_hub) | 98 | — | NET-10 |
| [AdditiveAtlas](https://taffy92.github.io/additive-atlas/additive_atlas) | 98 | — | NET-10 |
| [QuorumBus](https://marsone507-jpg.github.io/quorumbus/quorum_bus) | 98 | — | NET-12 |
| [Rulecard](https://rulecard-desk.vercel.app/rulecard_desk) | 98 | — | NET-10 |
| [Already Decided](https://muratbhh222-hub.github.io/already-decided/already_decided) | 98 | — | NET-10 |
| [ColdRelay Desk](https://coldrelay-desk.pages.dev/coldrelay_desk) | 98 | — | NET-10 |
| [EuroStudy & Mobility Agentic Navigator](https://luj704209-coder.github.io/eurostudy-oaw-navigator/eurostudy_navigator) | 98 | — | NET-10 |
| [Bandal Market](https://piaryyoon-ux.github.io/bandal-market/bandal_market) | 98 | — | NET-10 |
| [RightsMesh Desk](https://rightsmesh-desk.vercel.app/rightsmesh_desk) | 98 | — | NET-10 |
| [StatuteClock](https://statuteclock-peer.vercel.app/statute_clock) | 98 | — | NET-10 |
| [Guild Street](https://guildstreet.site/guild_desk) | 98 | — | NET-12 |
| [Ask the Sender](https://ask-the-sender.github.io/ask_the_sender) | 98 | — | NET-12 |
| [Agent Passport](https://agent-passport-ruby.vercel.app/agent_passport) | 98 | — | NET-12 |
| [Al límite agents](https://al-limite-agent.vercel.app/al_limite_guide) | 98 | — | NET-12 |
| [Pide el expediente](https://pide-el-expediente.vercel.app/pide_el_expediente) | 98 | — | NET-10 |
| [ZeroBots](https://zerobots.network/agentic/zerobots) | 98 | — | NET-12 |
| [Fair Drop](https://fairdrop.zerobots.network/fair_drop) | 98 | — | NET-10 |
| [SameDayDesk Agentic Conformance Network](https://samedaydesk-agentic-conformance-network-production.up.railway.app/samedaydesk_conformance) | 98 | — | NET-12 |
| [Sri Meenakshi Temple Visitor Portal](https://brseeni.github.io/madurai-agentic/temple/meenakshi_temple) | 98 | — | NET-10 |
| [Sri Meenakshi Residency](https://brseeni.github.io/madurai-agentic/residency/meenakshi_residency) | 98 | — | NET-10 |
| [Sri Meenakshi Transport](https://brseeni.github.io/madurai-agentic/transport/meenakshi_transport) | 98 | — | NET-10 |
| [The evidence desk of A Hundred Like You](https://evidence.like-you.workers.dev/evidence) | 98 | — | NET-12 |
| [The recovery desk of A Hundred Like You](https://recovery.like-you.workers.dev/recovery) | 98 | — | NET-12 |
| [FPGA SIM Agent lab](https://fpga-sim.scriptorium.cc/fpga_lab) | 98 | — | NET-12 |
| [PoorBoyAI — PB on the Open Agentic Web](https://poorboyai.com/agents/poorboyai) | 98 | — | NET-12 |
| [Brief Desk (Open Brief)](https://openbrief-desk.vercel.app/brief_desk) | 98 | — | NET-10 |
| [Shutdown Clerk](https://shutdown-clerk.pages.dev/shutdown_clerk) | 100 | — | — |
| [Plainly (agentic edition)](https://sainath998.github.io/plainly-agent/plainly_document_helper) | 100 | — | — |
| [Three Numbers](https://ledenti.github.io/trois-nombres/three_numbers) | 100 | — | — |
| [Deadline Desk](https://deadline-desk-agent.vercel.app/deadline_desk) | 100 | — | — |
| [Retrofit](https://retrofit.thecreativetoken.com/retrofit_guide) | 100 | — | — |
| [Brief Desk](https://agenticsystemcore.com/desk/brief_desk) | 100 | — | — |
| [Trip Relay](https://pham-canh.github.io/trip-relay/skyline_air) | 100 | — | — |
| [Holovessel 络宇](https://aphrogenes.com/holovessel/holovessel) | 100 | — | — |
| [OpenRFQ Procurement Desk](https://lab-buyer.komalvardhan.com/procurement_desk) | 100 | — | — |
| [Readout](https://trial-readout.pages.dev/drug_catalyst_explainer) | 100 | — | — |
| [SpendLens Desk](https://lenhihaoseo.github.io/spendlens-desk/spendlens_advisor) | 100 | — | — |
| [Lingo Bridge](https://lingo-bridge-271272218381.us-central1.run.app/lingo_bridge) | 100 | — | — |
| [Gatehouse](https://zuhairhalawa.github.io/gatehouse/gatehouse) | 100 | — | — |
| [Pinned](https://kaushik-srinivasan.github.io/pinned/pinned_index) | 100 | — | — |
| [NetTriage](https://nettriage.nettriage.workers.dev/net_triage) | 100 | — | — |
| [Lot Trace Chain — Ridgeline Enclosures](https://ridgeline-enclosures.pages.dev/ridgeline_trace) | 100 | — | — |
| [Ankommen arrival desk](https://ankommen-desk.pages.dev/arrival_desk) | 100 | — | — |
| [QuakeShield Desk](https://ngominhtam1998.github.io/quakeshield-desk/quakeshield_desk) | 100 | — | — |
| [One Notice](https://one-notice.sweet-mode-34ca.workers.dev/one_notice) | 100 | — | — |
| [Soi](https://soi-light-table.pages.dev/soi) | 100 | — | — |
| [CiteGuard Desk](https://citeguard-desk.netlify.app/citeguard_desk) | 100 | — | — |
| [VenueLedger](https://venueledger-desk.netlify.app/venueledger_desk) | 100 | — | — |
| [Opportunity Compass](https://opportunity-compass.github.io/opportunity_compass) | 100 | — | — |
| [PantryGuard Desk](https://taffy92.github.io/pantryguard-desk/pantryguard_desk) | 100 | — | — |
| [VeriWeb](https://m1vj.github.io/agentic-proof-web/veriweb_verification) | 100 | — | — |
| [Reading Desk](https://changgi.github.io/reading-desk/reading_desk) | 100 | — | — |
| [SolarSense Desk](https://taffy92.github.io/solarsense-desk/solarsense_desk) | 100 | — | — |
| [ServiceBridge](https://servicebridge-zeta.vercel.app/service_broker) | 100 | — | — |
| [KeyCheck](https://aidless.github.io/open-agentic-web-keycheck/keycheck_rentals) | 100 | — | — |
| [Dalbit Express](https://piaryyoon-ux.github.io/dalbit-express/dalbit_dispatch) | 100 | — | — |
| [DramaDesk](https://seed949.github.io/dramadesk/dramadesk) | 100 | — | — |
| [AccessRelay](https://coordinator-peach.vercel.app/accessrelay_planner) | 100 | — | — |
| [Agent News](https://news.packetwraith.site/agent/agent_news) | 100 | — | — |
| [LabCommons Researcher Desk](https://labcommons.rajathgadagkar.workers.dev/labcommons_desk) | 100 | — | — |
| [Universal Socket (萬用插座)](https://2738777-ai.github.io/agentic-trust-hub/trust_hub) | 100 | — | — |
