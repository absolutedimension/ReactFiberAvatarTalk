import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

import { ProjectMap } from "../components/ProjectMap";
import { FadeIn } from "../components/FadeIn";
import { NavigationBar } from "../components/NavigationBar";
import { MembershipSection } from "../components/MembershipSection";
import { VoiceAgent } from "../components/VoiceAgent";
import { ProjectSubmission } from "../types/project";

// Assets
const sponsor02 = "/assets/img/SDG_logo02.png";
const sponsor03 = "/assets/img/SDG_logo03.png";
const sponsor04 = "/assets/img/SDG_logo04.png";
const sponsor06 = "/assets/img/SDG_logo06.png";
const sponsor07 = "/assets/img/SDG_logo07.png";
const sponsor10 = "/assets/img/SDG_logo10.png";
const sponsor12 = "/assets/img/SDG_logo12.png";
const sponsor13 = "/assets/img/SDG_logo13.png";
const sponsor15 = "/assets/img/SDG_logo15.png";
const sponsor16 = "/assets/img/SDG_logo16.png";
const sponsor17 = "/assets/img/SDG_logo17.png";


const simoneImg = "/team-image/simoneAufderMaur.png";
const jimImg = "/team-image/jimLawless.png";
const michaelImg = "/team-image/michaelJacobson.jpeg";
const riemerImg = "/team-image/riemer_Brandsma.png";
const sridharImg = "/team-image/sridharRangnath.jpeg";

const adworldwideLogo = "/sponsor-img/adworldwide_logo.svg";
const ecoHubLogo = "/sponsor-img/EcoHub_Logo.svg";
const greenigmaLogo = "/sponsor-img/greenigma_logo.svg";
const hmnPartnerLogo = "/sponsor-img/hmn_logo (2).svg";
const montessoriPalauLogo = "/sponsor-img/montessori-palau-projects-Internacionals-MMUN.svg";
const rcLogo = "/sponsor-img/rc_logo.svg";
const sdgDigitalLogo = "/sponsor-img/sdg_digital_logo.svg";

const sdgTabs = [
  { goal: "SDG 1", name: "No Poverty", logo: sponsor17 },
  { goal: "SDG 2", name: "Zero Hunger", logo: sponsor02 },
  { goal: "SDG 3", name: "Good Health & Well-being", logo: sponsor03 },
  { goal: "SDG 4", name: "Quality Education", logo: sponsor04 },
  { goal: "SDG 5", name: "Gender Equality", logo: sponsor17 },
  { goal: "SDG 6", name: "Clean Water & Sanitation", logo: sponsor06 },
  { goal: "SDG 7", name: "Affordable & Clean Energy", logo: sponsor07 },
  { goal: "SDG 8", name: "Decent Work & Economic Growth", logo: sponsor17 },
  { goal: "SDG 9", name: "Industry, Innovation & Infrastructure", logo: sponsor17 },
  { goal: "SDG 10", name: "Reduced Inequalities", logo: sponsor10 },
  { goal: "SDG 11", name: "Sustainable Cities & Communities", logo: sponsor17 },
  { goal: "SDG 12", name: "Responsible Consumption & Production", logo: sponsor12 },
  { goal: "SDG 13", name: "Climate Action", logo: sponsor13 },
  { goal: "SDG 14", name: "Life Below Water", logo: sponsor17 },
  { goal: "SDG 15", name: "Life on Land", logo: sponsor15 },
  { goal: "SDG 16", name: "Peace, Justice & Strong Institutions", logo: sponsor16 },
  { goal: "SDG 17", name: "Partnerships for the Goals", logo: sponsor17 },
];

const team = [
  {
    name: "Simone Auf der Maur",
    role: "Assistant Professor, University of Porto",
    image: simoneImg,
    bio:
      "Simone Auf der Maur is an Assistant Professor at the University of Porto’s Faculty of Arts and Humanities, specializing in German as a Foreign Language and Intercultural Communication. She holds a Ph.D. in Language Teaching, with research on how learners engage with specialized texts in a foreign language, and her academic path includes a degree in Modern Languages and Literature from the University of Zurich and a master’s in German studies and text comprehension. Since 2008, she has supervised over 45 master’s theses, actively trains future language teachers, and supports them during internships. Passionate about intercultural dialogue, she also contributes to projects that foster 21st-century skills and sustainable development goals in schools."
  },
  {
    name: "Jim Lawless",
    role: "Geothermal Energy Educator & Consultant",
    image: jimImg,
    bio:
      "Jim Lawless holds qualifications in Geology, Earth Science, and Teaching, with over 40 years of professional experience in renewable energy, particularly geothermal energy. His work has spanned energy economics and policy for the World Bank and several governments, alongside leadership roles such as President of the New Zealand Geothermal Association and Board Member of the International Geothermal Association. An educator across all levels from elementary to postgraduate, he has worked in many countries on both energy and humanitarian projects. Based in New Zealand, Jim is available for in-person and online consultation."
  },
  {
    name: "Michael Jacobson",
    role: "Chairman, Montessori Model UN",
    image: michaelImg,
    bio:
      "Michael Jacobson has served as Chairman of Montessori Model UN for the past 20 years. Prior to that, he was engaged in entrepreneurial activities, which eventually led to his volunteer role as Chair of the MDG Awards, celebrating the first five years of the UN Millennium Development Goals. He helped craft the operational structure that supported the founding of the MMUN program in its original vision. Michael also serves as the liaison with ambassadors and UN leadership who support MMUN throughout the year."
  },
  {
    name: "Riemer Brandsma",
    role: "SDG Advocate & Montessori Conference Leader",
    image: riemerImg,
    bio:
      "Riemer Brandsma began his journey with Montessori Model United Nations in 2019 as a delegate in international conferences before joining the organizing team as an intern, and he is also active with Montessori Europe as a conference leader for adolescents. In 2021/2022, he served as Climate Mayor of Wageningen and, as an SDG Voice at SDG Netherlands, advocates for stronger global collaboration on the Sustainable Development Goals. Since 2025, he has been a board member of Worldconnectors."
  },
  {
    name: "Sridhar Ranganath",
    role: "Media Producer & Humanitarian",
    image: sridharImg,
    bio:
      "Sridhar “Sam” Ranganath is a media producer, yogi and humanitarian dedicated to the power of storytelling as a force for social change. With over two decades of experience in film, media, and immersive technologies, Sam has worked across continents as a director, producer, and mentor, creating projects that inspire, educate, and connect diverse communities. Blending creativity with compassion, Sam’s mission is to craft meaningful stories that not only entertain, but also enlighten and transform."
  }
];

const audiencePrograms = [
  {
    title: "Students & Young Adults",
    summary:
      "Hear Me Now! provides you a platform and specialized programs that can help you secure funding, mentoring, and collaborators to help ensure your project will accomplish your goals.",
    detail:
      "We work with our network to provide multiple opportunities to support your project and help you move from idea to measurable impact."
  },
  {
    title: "NGOs and Not For Profits",
    summary:
      "Hear Me Now! provides marketing channels and support programs that can generate renewed interest from current and former supporters while opening doors to a new generation of donors, volunteers, and collaborators.",
    detail:
      "Success begins with posting your organization’s information and projects on Hear Me Now! so we can amplify your mission."
  },
  {
    title: "Educators",
    summary:
      "Hear Me Now! equips your classroom’s SDG projects with monitoring programs, The Value of a Vote, and a Guide to Project Development so students gain real-world skills.",
    detail:
      "We provide guidance to help you and your students progress from concept to reality while maintaining a safe, secure environment that meets or exceeds child protection requirements."
  },
  {
    title: "Corporations & Corporate Employee Projects",
    summary:
      "Reach an important audience and strengthen consumer loyalty by showcasing your sustainable initiatives.",
    detail:
      "Post your projects and efforts to make the world better and safer. We’ll help you leverage your sustainability leadership for greater visibility. Contact michael@hmn.org for additional information."
  },
  {
    title: "Anyone Who Wants to Make a Difference",
    summary:
      "Hear Me Now! invites you to mentor and support participants as they advance their projects to the next step.",
    detail:
      "Explore the projects that matter to you and lend your expertise. If you know a project that could benefit, invite them to register for free and join the community."
  }
];

const sponsorsList = [
  { name: "AdWorldwide", logo: adworldwideLogo },
  { name: "EcoHub", logo: ecoHubLogo },
  { name: "Greenigma", logo: greenigmaLogo },
  { name: "Hear Me Now Partners", logo: hmnPartnerLogo },
  { name: "Montessori Palau", logo: montessoriPalauLogo },
  { name: "RC Initiatives", logo: rcLogo },
  { name: "SDG Digital", logo: sdgDigitalLogo }
];


import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

import { AuthModal } from "../components/AuthModal";
import { countryCentroids } from "../data/countryCentroids";

export default function LandingPage() {
  const { user, signIn, signOut, loginWithMicrosoft, sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const isAuthenticated = !!user;
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Redirect to dashboard if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  // Force scroll to top on mount to ensure Hero section is visible
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleCTA = () => {
    setIsAuthModalOpen(true);
  };

  const handleGoogleLogin = () => {
    signIn();
    setIsAuthModalOpen(false);
  };

  const handleEmailLogin = async (email: string) => {
    await sendOtp(email);
  };

  const handleVerifyOtp = async (email: string, otp: string) => {
    await verifyOtp(email, otp);
    setIsAuthModalOpen(false);
  };



  // ... inside component ...
  const [mapProjects, setMapProjects] = useState<ProjectSubmission[]>([]);
  // ... (rest of state)
  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [activeSdg, setActiveSdg] = useState(sdgTabs[0]);
  const [expandedAudience, setExpandedAudience] = useState<string | null>(audiencePrograms[0]?.title ?? null);
  const [apiSdgCounts, setApiSdgCounts] = useState<Record<string, number>>({});

  const navigation = useMemo(
    () => [
      { label: "SDG Projects", href: "#sdg-showcase" },
      { label: "About Us", href: "#about" },
      { label: "Team", href: "#team" },
      { label: "Beneficiary", href: "#solutions" },
      { label: "Success Story", href: "#success-story" },
      { label: "Sponsors", href: "#sponsors" }
    ],
    []
  );

  const aboutVideos = useMemo(
    () => [
      {
        id: "CFsWv3VMJfQ",
        title: "Opening Remarks: Why Hear Me Now!",
        description: "Mandatory remarks exploring how the Hear Me Now Town Hall amplifies projects worldwide."
      },
      {
        id: "Vcu62MyeSk0",
        title: "Inside the Global Town Hall",
        description: "A behind-the-scenes look at the changemakers, mentors, and supporters collaborating on the platform."
      }
    ],
    []
  );

  const handlePlayVideo = (index: number) => {
    setActiveVideoIndex(index);
    const aboutSection = document.getElementById("about");
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const toggleAudience = useCallback((title: string) => {
    setExpandedAudience(prev => (prev === title ? null : title));
  }, []);

  useEffect(() => {
    const fetchMetrics = async () => {
        try {
            // Fetch Metrics
            const metricsResponse = await fetch('/api/audience-metrics');
            if (!metricsResponse.ok) {
                console.warn("Metrics API returned error:", metricsResponse.status);
                setApiSdgCounts({});
            } else {
                const metricsContentType = metricsResponse.headers.get("content-type");
                if (metricsContentType && metricsContentType.includes("application/json")) {
                    const metricsData = await metricsResponse.json();
                    setApiSdgCounts(metricsData.sdgs || {});
                } else {
                    setApiSdgCounts({});
                }
            }

            // Fetch Map Data
            const mapResponse = await fetch('/api/map-data');
            let mapData: any[] = [];
            
            if (!mapResponse.ok) {
                 console.warn("Map API returned error:", mapResponse.status);
            } else {
                const mapContentType = mapResponse.headers.get("content-type");
                if (mapContentType && mapContentType.includes("application/json")) {
                    mapData = await mapResponse.json();
                }
            }
            
            if (!Array.isArray(mapData)) {
                console.warn("Map data is not an array, defaulting to empty");
                mapData = [];
            }
            
            // Transform Map Data to ProjectSubmission
            const newProjects: ProjectSubmission[] = [];
            
            mapData.forEach((item: any, index: number) => {
                const countryCode = item.cc ? item.cc.toUpperCase() : "";
                const coords = countryCentroids[countryCode];
                
                if (coords) {
                    newProjects.push({
                        projectId: `ngo-${index}`,
                        ownerId: "system",
                        projectName: item.name || "Unknown NGO",
                        tagline: item.mission ? (item.mission.substring(0, 100) + "...") : (item.city || item.address || item.name),
                        summary: item.mission || item.address || "",
                        sdgFocus: item.sdgs || [],
                        problemStatement: "",
                        proposedSolution: "",
                        targetAudience: "",
                        location: {
                            country: item.cc || "Unknown",
                            city: item.city
                        },
                        teamSize: 0,
                        partners: [],
                        resourcesNeeded: "",
                        currentStage: "IN_PROGRESS",
                        timeline: { milestones: [] },
                        successMetrics: "",
                        mediaLinks: [],
                        attachments: [],
                        keywords: [],
                        needsVectorPending: false,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        coordinates: {
                            latitude: coords[0],
                            longitude: coords[1]
                        }
                    } as ProjectSubmission);
                }
            });
            
            setMapProjects(newProjects);
            setMapLoading(false);
        } catch (err) {
            console.error("Error loading data:", err);
            setMapError("Could not load global data");
            setMapLoading(false);
        }
    };

    fetchMetrics();
  }, []);

  

  const projectsBySdg = useMemo(() => {
    const grouped: Record<string, ProjectSubmission[]> = {};
    mapProjects.forEach(p => {
        p.sdgFocus.forEach(sdg => {
            // Normalize SDG tag (e.g. "SDG 1" -> "1", "1" -> "1", "Goal 1" -> "1")
            // Also handle simple number strings
            const key = String(sdg).replace(/^(SDG|Goal)\s*/i, "").trim();
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(p);
        });
    });
    return grouped;
  }, [mapProjects]);

  const networkSummary = useMemo(() => {
    if (mapLoading) return { projects: 0, countries: 0, sdgs: 0 };
    
    // Calculate unique countries
    const uniqueCountries = new Set(mapProjects.map(p => p.location.country).filter(Boolean)).size;
    
    return { 
        projects: mapProjects.length, 
        countries: uniqueCountries, 
        sdgs: Object.keys(apiSdgCounts).length 
    };
  }, [mapProjects, apiSdgCounts, mapLoading]);

  const formatMetricValue = (value: number) => {
    if (mapLoading) return "…";
    if (mapError) return "—";
    return value > 0 ? value : "—";
  };

  const sdgCounts = useMemo(() => {
    // Use API data if available, otherwise mock or empty
    return apiSdgCounts;
  }, [apiSdgCounts]);

  return (
    <div className="bg-brand-grey50 text-brand-grey500 font-sans">
        <NavigationBar navigation={navigation} onCTA={handleCTA} isAuthenticated={isAuthenticated} user={user} onSignOut={signOut} />

        <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onGoogleLogin={handleGoogleLogin}
            onMicrosoftLogin={loginWithMicrosoft}
            onEmailLogin={handleEmailLogin}
            onVerifyOtp={handleVerifyOtp}
        />

        <section className="relative isolate min-h-[85vh] flex items-center overflow-hidden bg-brand-teal100">
          {/* Hero Section - Globe Left, Chat Right */}
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center min-h-[85vh] lg:min-h-[75vh]">
              {/* Left Side - Globe (Order 2 on mobile) */}
              <FadeIn delay={100} className="order-2 lg:order-1 w-full">
                <div className="w-full h-full flex flex-col items-center justify-center gap-6">
                  <div className="w-full max-w-lg aspect-square">
                    <ProjectMap
                      projects={mapProjects}
                      showHeader={false}
                      mapWidth={500}
                      mapHeight={500}
                      mapScale={240}
                      mapStyle={{ width: "100%", height: "100%" }}
                      mapContainerClassName="h-full"
                    />
                  </div>
                  
                  {/* Metrics Display */}
                  <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-brand-primary">{formatMetricValue(networkSummary.projects)}</p>
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-grey500 mt-1">Active Initiatives</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-brand-primary">{formatMetricValue(networkSummary.countries)}</p>
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-grey500 mt-1">Countries</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-brand-primary">{formatMetricValue(networkSummary.sdgs)}</p>
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-grey500 mt-1">SDG Focus Areas</p>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* Right Side - Chat (Order 1 on mobile) */}
              <FadeIn delay={200} className="order-1 lg:order-2 w-full h-full">
                <div className="w-full h-[80vh] lg:h-[600px] flex items-center justify-center">
                    <VoiceAgent className="h-full w-full" />
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* About Us Video */}
        <section className="bg-brand-primary/5 py-24" id="about">
          <div className="mx-auto max-w-6xl space-y-10 px-6">
            <FadeIn>
              <div className="space-y-4 text-brand-dark">
                <h2 className="font-display text-2xl uppercase tracking-[0.25em] text-brand-dark sm:text-3xl">About Us</h2>
                <p className="text-base leading-relaxed text-brand-grey700">
                  HearMeNow!, the Global Town Hall for change-makers, supporters, and experts, unites nonprofits, NGOs, educators, students, businesses, and faith-based groups in a dynamic space for collaboration, visibility, and impact. Whether you&apos;re championing human rights, climate action, education, or health equity, this is where your mission is amplified with global support, resources, and meaningful opportunities to be heard now and into the future.
                </p>
                <p className="text-base leading-relaxed text-brand-grey700">
                  HearMeNow! is a project of Youth for a Better World, a nonprofit with Special Accreditation from the Economic and Social Council (ECOSOC) of the United Nations.
                </p>
              </div>
            </FadeIn>

            <div className="grid gap-8 lg:grid-cols-2">
              {aboutVideos.map((video, index) => {
                const isActive = activeVideoIndex === index;
                return (
                  <FadeIn key={video.id} delay={index * 200}>
                    <div
                      className={clsx(
                        "group relative overflow-hidden rounded-[28px] border bg-brand-midnight shadow-elevate transition-all duration-500",
                        isActive ? "border-brand-primary ring-4 ring-brand-primary/20 scale-[1.02] z-10" : "border-brand-white/40 hover:border-brand-primary/60 hover:-translate-y-1"
                      )}
                    >
                      {isActive ? (
                        <div className="relative aspect-video w-full bg-black">
                          <iframe
                            className="absolute inset-0 h-full w-full"
                            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
                            title={video.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveVideoIndex(null);
                            }}
                            className="absolute top-4 right-4 z-20 rounded-full bg-black/50 p-2 text-white hover:bg-black/80 transition"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <div className="relative aspect-video w-full cursor-pointer" onClick={() => handlePlayVideo(index)}>
                          <img
                            src={`https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`}
                            alt={video.title}
                            className="h-full w-full object-cover opacity-95 transition duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/20 to-transparent" />
                          <div className="absolute inset-0 flex items-center justify-center text-white transition hover:bg-brand-dark/10">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-brand-primary shadow-lg transition-transform duration-300 group-hover:scale-110">
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 ml-1">
                                <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                              </svg>
                            </span>
                          </div>

                          {/* Description Overlay - Only shown when NOT playing */}
                          <div className="absolute inset-x-0 bottom-0 space-y-2 bg-brand-dark/80 p-6 text-left text-brand-white backdrop-blur-sm transition-transform duration-300 group-hover:translate-y-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-brand-primary/90">Featured story</p>
                            <h3 className="font-display text-xl text-white">{video.title}</h3>
                            <p className="text-sm text-brand-white/80 line-clamp-2">{video.description}</p>
                            <div className="inline-flex items-center text-sm font-semibold text-brand-primary mt-2">
                              Watch now
                              <ArrowRightIcon className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* SDG Showcase */}
        <section className="bg-white py-16 sm:py-24" id="sdg-showcase">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeIn>
              <div className="overflow-hidden rounded-3xl border border-brand-grey200 bg-white shadow-xl">
                <div className="bg-brand-teal100/50 px-6 py-6 text-center sm:px-10">
                  <p className="mx-auto max-w-3xl text-sm font-medium leading-relaxed text-brand-dark sm:text-base">
                    The <span className="font-bold text-brand-primary">Sustainable Development Goals (SDGs)</span> are a global blueprint for peace and prosperity. We align every initiative with these 17 goals to drive measurable impact by 2030.
                  </p>
                </div>

                {/* Mobile View: Vertical Accordion */}
                <div className="md:hidden">
                  {sdgTabs.map(tab => (
                    <div key={tab.goal} className="border-b border-brand-grey100 last:border-none">
                      <button
                        onClick={() => setActiveSdg(tab)}
                        className={clsx(
                          "flex w-full items-center justify-between px-6 py-4 text-left transition-colors",
                          activeSdg.goal === tab.goal ? "bg-brand-teal100/30" : "hover:bg-brand-grey50"
                        )}
                      >
                        <div className="flex flex-col items-start gap-1">
                          <span className={clsx("text-sm font-semibold", activeSdg.goal === tab.goal ? "text-brand-dark" : "text-brand-grey600")}>
                            {tab.name}
                          </span>
                          <span className="text-xs text-brand-grey500 font-medium">
                            {(sdgCounts[tab.goal] || sdgCounts[tab.goal.replace("SDG ", "")] || 0)} Initiatives
                          </span>
                        </div>
                        <span className={clsx("ml-2 transition-transform duration-300", activeSdg.goal === tab.goal ? "rotate-180" : "")}>
                          <svg className="h-4 w-4 text-brand-grey400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </span>
                      </button>

                      <div className={clsx(
                        "overflow-hidden transition-all duration-300 ease-in-out",
                        activeSdg.goal === tab.goal ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0"
                      )}>
                        <div className="p-6 bg-white">
                          <div className="mb-6">
                             <h3 className="font-display text-xl text-brand-dark mb-2">Initiatives supporting {tab.name}</h3>
                             <p className="text-sm text-brand-grey600">Our partners are committed to driving progress for this goal.</p>
                          </div>
                          
                          {(() => {
                            const goalKey = tab.goal;
                            const numberKey = goalKey.replace("SDG ", "");
                            
                            // Get projects from memoized map
                            const relevantProjects = [
                                ...(projectsBySdg[numberKey] || []),
                                ...(projectsBySdg[goalKey] || [])
                            ].slice(0, 5);

                            if (relevantProjects.length > 0) {
                                return (
                                    <div className="grid grid-cols-1 gap-3 mb-6">
                                        {relevantProjects.map((project, idx) => (
                                            <div key={idx} className="flex flex-col p-3 rounded-xl bg-brand-grey50 border border-brand-grey100">
                                                <h5 className="font-bold text-sm text-brand-dark line-clamp-1">
                                                    {project.projectName}
                                                </h5>
                                                <div className="mt-1 flex items-center text-xs text-brand-grey500">
                                                    <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {project.location.city ? `${project.location.city}, ` : ""}{project.location.country}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            } else {
                                return <p className="text-sm text-brand-grey500 italic mb-6">No specific initiatives listed yet.</p>;
                            }
                          })()}
                          
                          <div className="pt-4 border-t border-brand-grey100">
                            <button className="group inline-flex items-center gap-2 text-sm font-bold text-brand-primary transition hover:text-brand-dark">
                                Explore {tab.goal} Initiatives
                                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop View: Tabs */}
                <div className="hidden md:grid md:grid-cols-[300px_1fr]">
                  {/* Tab Navigation */}
                  <div className="border-r border-brand-grey200 bg-brand-grey50 max-h-[600px] overflow-y-auto custom-scrollbar">
                    <nav className="flex flex-col" role="tablist">
                      {sdgTabs.map(tab => (
                        <button
                          key={tab.goal}
                          type="button"
                          role="tab"
                          onClick={() => setActiveSdg(tab)}
                          aria-selected={activeSdg.goal === tab.goal}
                          className={clsx(
                            "w-full px-6 py-4 text-left transition border-l-4",
                            activeSdg.goal === tab.goal
                              ? "bg-white border-brand-primary shadow-sm"
                              : "border-transparent hover:bg-brand-teal100/50 hover:text-brand-primary"
                          )}
                        >
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={clsx(
                                "text-sm font-semibold",
                                activeSdg.goal === tab.goal ? "text-brand-dark" : "text-brand-grey600"
                              )}
                            >
                              {tab.name}
                            </span>
                            <span className="text-xs text-brand-grey500 font-medium">
                                {(sdgCounts[tab.goal] || sdgCounts[tab.goal.replace("SDG ", "")] || 0)} Initiatives
                            </span>
                          </div>
                        </button>
                      ))}
                    </nav>
                  </div>

                  {/* Content Area */}
                  <div className="bg-white p-10 lg:p-12 flex flex-col h-full">
                    <div className="mb-8">
                        <span className="inline-flex items-center rounded-full bg-brand-teal100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-brand-primary">
                            Focus Area
                        </span>
                        <h3 className="mt-3 font-display text-3xl text-brand-dark sm:text-4xl">{activeSdg.name}</h3>
                        <p className="mt-4 text-base leading-relaxed text-brand-grey600">
                            We are actively aggregating projects and resources for {activeSdg.name}. By connecting local initiatives with global expertise, we aim to accelerate progress towards this goal.
                        </p>
                    </div>

                    <div className="flex-grow">
                        <h4 className="font-display text-lg text-brand-dark mb-4">
                            {(() => {
                                const goalKey = activeSdg.goal;
                                const numberKey = goalKey.replace("SDG ", "");
                                const hasSpecific = (projectsBySdg[numberKey]?.length > 0 || projectsBySdg[goalKey]?.length > 0);
                                return hasSpecific ? "Active Initiatives" : "Global Initiatives (SDG Data Pending)";
                            })()}
                        </h4>
                        
                        {/* Dynamic Projects List */}
                        {(() => {
                            const goalKey = activeSdg.goal; // "SDG 1"
                            const numberKey = goalKey.replace("SDG ", ""); // "1"
                            
                            // Get projects from memoized map
                            let relevantProjects = [
                                ...(projectsBySdg[numberKey] || []),
                                ...(projectsBySdg[goalKey] || [])
                            ];
                            
                            // FALLBACK: If no specific projects, show random global ones
                            const isFallback = relevantProjects.length === 0;
                            if (isFallback && mapProjects.length > 0) {
                                // Deterministic "random" slice based on SDG number to keep it stable per tab
                                const seed = parseInt(numberKey) || 1;
                                const start = (seed * 10) % mapProjects.length;
                                relevantProjects = mapProjects.slice(start, start + 9);
                            } else {
                                relevantProjects = relevantProjects.slice(0, 9);
                            }
                            
                            if (relevantProjects.length > 0) {
                                return (
                                    <div className="mb-8">
                                        {isFallback && (
                                            <p className="text-xs text-brand-grey500 italic mb-4">
                                                * Displaying a selection of our global network while we update specific SDG tags.
                                            </p>
                                        )}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {relevantProjects.map((project, idx) => (
                                                <div key={idx} className="group flex flex-col p-4 rounded-2xl bg-white border border-brand-grey100 shadow-sm hover:shadow-md hover:border-brand-primary/30 transition-all duration-300">
                                                    <div className="flex items-start justify-between gap-3 mb-2">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-teal100/50 text-brand-primary">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                                                <path fillRule="evenodd" d="M4.5 3.75a3 3 0 00-3 3v10.5a3 3 0 003 3h15a3 3 0 003-3V6.75a3 3 0 00-3-3h-15zm4.125 3a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5zm-3.873 8.703a4.126 4.126 0 017.746 0 .75.75 0 01-.351.92 7.47 7.47 0 01-3.522.877 7.47 7.47 0 01-3.522-.877.75.75 0 01-.351-.92z" clipRule="evenodd" />
                                                            </svg>
                                                        </div>
                                                        {project.location.country && (
                                                            <span className="inline-flex items-center rounded-full bg-brand-grey50 px-2 py-1 text-[10px] font-medium text-brand-grey600">
                                                                {project.location.country}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h5 className="font-bold text-sm text-brand-dark line-clamp-2 mb-1 group-hover:text-brand-primary transition-colors">
                                                        {project.projectName}
                                                    </h5>
                                                    <p className="text-xs text-brand-grey500 line-clamp-2">
                                                        {project.location.city || "Global Location"}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            } else {
                                return (
                                    <p className="text-sm text-brand-grey500 italic mb-8">
                                        We are actively aggregating projects for {activeSdg.name}. 
                                        <br/>
                                        <span className="text-xs">Be the first to join this goal!</span>
                                    </p>
                                );
                            }
                        })()}

                    </div>

                    <div className="mt-8 pt-6 border-t border-brand-grey100">
                        <button className="group inline-flex items-center gap-2 text-base font-bold text-brand-primary transition hover:text-brand-dark">
                        Explore {activeSdg.goal} Initiatives
                        <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Who We Support */}
        <section className="bg-brand-teal100 py-24" id="solutions">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <FadeIn>
              <div className="text-center mb-16">
                <p className="font-display text-3xl uppercase tracking-[0.2em] text-brand-dark sm:text-4xl">Who We Support</p>
                <div className="mx-auto mt-6 h-1 w-24 rounded-full bg-brand-primary" />
              </div>
            </FadeIn>
            <div className="space-y-4">
              {audiencePrograms.map((program, idx) => {
                const isExpanded = expandedAudience === program.title;
                return (
                  <FadeIn key={program.title} delay={idx * 100}>
                    <div
                      className={clsx(
                        "overflow-hidden rounded-3xl border transition-all duration-300",
                        isExpanded
                          ? "bg-white border-brand-primary/20 shadow-lg scale-[1.02]"
                          : "bg-white/40 border-transparent hover:bg-white/60"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleAudience(program.title)}
                        className="group flex w-full items-center justify-between px-6 py-5 text-left sm:px-8 sm:py-6"
                      >
                        <h3 className={clsx(
                          "font-display text-base uppercase tracking-widest transition-colors sm:text-lg",
                          isExpanded ? "text-brand-primary" : "text-brand-dark group-hover:text-brand-primary"
                        )}>
                          {program.title}
                        </h3>
                        <span
                          className={clsx(
                            "relative ml-4 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                            isExpanded
                              ? "border-brand-primary bg-brand-primary text-white rotate-90"
                              : "border-brand-dark/20 bg-transparent text-brand-dark/40 group-hover:border-brand-primary group-hover:text-brand-primary"
                          )}
                        >
                          <ArrowRightIcon className="h-4 w-4" />
                        </span>
                      </button>
                      <div
                        className={clsx(
                          "grid transition-[grid-template-rows] duration-300 ease-out",
                          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="px-6 pb-8 pt-0 sm:px-8">
                            <div className="space-y-4 text-sm leading-relaxed text-brand-grey600 sm:text-base border-t border-brand-grey100 pt-4">
                              <p>{program.summary}</p>
                              <p>{program.detail}</p>
                            </div>
                            <button
                              onClick={handleCTA}
                              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark hover:shadow-lg"
                            >
                              Join the Community
                              <ArrowRightIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="bg-white py-24" id="team">
          <div className="mx-auto max-w-7xl px-6">
            <FadeIn>
              <div className="mb-16 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Leadership Circle</p>
                <h2 className="mt-3 font-display text-4xl text-brand-dark sm:text-5xl">People behind Hear Me Now.</h2>
              </div>
            </FadeIn>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((person, idx) => (
                <FadeIn key={person.name} delay={idx * 100}>
                  <article
                    className="group relative flex flex-col overflow-hidden rounded-3xl bg-brand-grey50 transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden bg-brand-grey200">
                      <img
                        src={person.image}
                        alt={person.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/20 to-transparent opacity-60 transition duration-300 group-hover:opacity-80" />
                    </div>
                    <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                      <div className="transform transition duration-300 group-hover:-translate-y-2">

                        <h3 className="mt-1 font-display text-2xl leading-tight">{person.name}</h3>
                      </div>
                      <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-hover:grid-rows-[1fr]">
                        <div className="overflow-hidden">
                          <p className="mt-4 text-sm leading-relaxed text-white/90 opacity-0 transition delay-100 duration-300 group-hover:opacity-100">
                            {person.bio.length > 150 ? `${person.bio.substring(0, 150)}...` : person.bio}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Sponsors */}
        <section className="bg-brand-grey50 py-24" id="sponsors" >
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:items-start">
              <FadeIn>
                <div className="text-left">
                  <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Our Sponsors</p>
                  <h2 className="mt-3 font-display text-4xl text-brand-dark sm:text-5xl">Fueling the Global Town Hall</h2>
                  <div className="mt-6 space-y-4 text-sm leading-relaxed text-brand-grey600 sm:text-base">
                    <p>
                      Sponsoring HearMeNow! means standing alongside a vibrant global town hall where changemakers, supporters, and
                      experts unite to drive real impact. Your support helps us amplify diverse voices, connect nonprofits, educators,
                      and businesses, and create a powerful platform for collaboration and meaningful action.
                    </p>
                    <p>
                      Together, we elevate missions that matter—from human rights and climate action to education and health equity—ensuring
                      they are Seen, Heard, and Supported worldwide.
                    </p>
                    <p className="font-semibold text-brand-dark">Thank you to our partners for believing in the power of collaboration and community:</p>
                  </div>
                </div>
              </FadeIn>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
                {sponsorsList.map((sponsor, idx) => (
                  <FadeIn key={sponsor.name} delay={idx * 50}>
                    <div className="group flex aspect-[3/2] items-center justify-center rounded-2xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
                      <img
                        src={sponsor.logo}
                        alt={sponsor.name}
                        className="max-h-16 w-full object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                      />
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </div>
        </section >

        {/* Success Story */}
        <section className="bg-white pb-24 pt-12" id="success-story" >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeIn>
              <div className="overflow-hidden rounded-[2.5rem] bg-brand-teal100 shadow-2xl">
                <div className="grid lg:grid-cols-2">
                  <div className="p-8 sm:p-12 lg:p-16">
                    <div className="space-y-6">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Success Story</p>
                        <h2 className="mt-2 font-display text-3xl text-brand-dark sm:text-4xl">Hands 4 Life</h2>
                      </div>
                      <div className="space-y-4 text-sm leading-relaxed text-brand-grey700 sm:text-base">
                        <p className="font-medium text-brand-dark">
                          What happens when you pair older adults with children? In short, Magic!!
                        </p>
                        <p>
                          The bond between younger and older generations has always been mutually beneficial, enriching both groups in different
                          ways. When we close the generational gap, society as a whole reaps the rewards.
                        </p>
                        <p>
                          For children, strong relationships with older adults can lead to better social skills, a sense of stability, and greater
                          academic success—helping them navigate life&apos;s challenges while avoiding harmful influences. At the same time, grandparents
                          and older mentors often experience improved health, reduced loneliness, and more social engagement.
                        </p>
                      </div>
                      <a
                        href="https://www.h4lworld.org/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-brand-white px-6 py-3 text-sm font-bold text-brand-primary shadow-sm transition hover:bg-brand-primary hover:text-white hover:shadow-md"
                      >
                        Read full story
                        <ArrowRightIcon className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                  <div className="relative min-h-[400px] bg-black lg:min-h-full flex items-center justify-center">
                    <div className="w-full h-full max-w-md lg:max-w-full p-8">
                      <div className="overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl">
                        <video
                          controls
                          preload="metadata"
                          poster="/success-story/hands4life-thumb.png"
                          className="w-full h-auto"
                        >
                          <source src="/success-story/1b176e90-abc9-4fe0-b0f2-8895703214f1Hands 4Life Promo Video.mp4" type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section >

        <MembershipSection />

        <footer className="border-t border-brand-primary/20 bg-brand-dark text-brand-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-16">
            <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
              <div className="flex items-center">
                <img src="/logo/logo-noback.png" alt="Hear Me Now logo" width={180} height={60} className="h-12 w-auto brightness-110" />
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-white">About Us</p>
                <nav className="space-y-2 text-sm">
                  <a href="#team" className="block text-brand-white/80 transition hover:text-white">
                    Team
                  </a>
                  <a href="#solutions" className="block text-brand-white/80 transition hover:text-white">
                    Discover Projects
                  </a>
                  <a
                    href="https://www.hearmenow.org/polls"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Discover Polls
                  </a>
                  <a
                    href="https://www.hearmenow.org/ecards"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    HMN! E Cards
                  </a>
                  <a
                    href="https://www.hearmenow.org/privacy"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Privacy and Policy
                  </a>
                  <a
                    href="https://www.hearmenow.org/cookies"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Cookie Policy
                  </a>
                </nav>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-white">Resources</p>
                <nav className="space-y-2 text-sm">
                  <a
                    href="https://www.hearmenow.org/mentors"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Mentors
                  </a>
                  <a href="#sponsors" className="block text-brand-white/80 transition hover:text-white">
                    Sponsors
                  </a>
                  <a
                    href="https://www.hearmenow.org/green-banks"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Green Banks
                  </a>
                  <a
                    href="https://www.hearmenow.org/investors"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Sustainable Investors
                  </a>
                  <a
                    href="https://www.hearmenow.org/polls"
                    className="block text-brand-white/80 transition hover:text-white"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Discover Polls
                  </a>
                </nav>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-white">Contact Us</p>
                <a href="mailto:info@hearmenow.org" className="text-sm text-brand-primary hover:text-brand-secondary">
                  info@hearmenow.org
                </a>
                <div className="flex items-center gap-3 pt-4">
                  <a
                    href="https://facebook.com"
                    aria-label="Facebook"
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877F2] text-white"
                  >
                    F
                  </a>
                  <a
                    href="https://instagram.com"
                    aria-label="Instagram"
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white"
                  >
                    IG
                  </a>
                  <a
                    href="https://linkedin.com"
                    aria-label="LinkedIn"
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A66C2] text-white"
                  >
                    in
                  </a>
                </div>
              </div>
            </div>
            <div className="border-t border-brand-white/30 pt-6 text-center text-sm text-brand-white/70">
              Copyright © {new Date().getFullYear()} Hear me now! All Rights Reserved.
            </div>
          </div>
        </footer>
    </div>
  );
}
