import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

import { ProjectMap } from "../components/ProjectMap";
import { FadeIn } from "../components/FadeIn";
import { NavigationBar } from "../components/NavigationBar";
import { MembershipSection } from "../components/MembershipSection";
import AvatarInterface from "../AvatarInterface"; // Replaced VoiceAgent
// import { ProjectSubmission } from "../types/project"; // Removed type import

// Assets (Placeholder paths - ensure these exist or use placeholders)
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
import { initDb, loadAllRows } from "../sqliteClient";
import { Canvas } from "@react-three/fiber";
import { Globe3D } from "../components/Globe3D";
import React, { Suspense } from 'react'; // Added React and Suspense import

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

    const handleEmailLogin = async (email) => {
        await sendOtp(email);
    };

    const handleVerifyOtp = async (email, otp) => {
        await verifyOtp(email, otp);
        setIsAuthModalOpen(false);
    };



    // ... inside component ...
    const [mapProjects, setMapProjects] = useState([]);
    // ... (rest of state)
    const [mapLoading, setMapLoading] = useState(true);
    const [mapError, setMapError] = useState(null);
    const [activeVideoIndex, setActiveVideoIndex] = useState(null);
    const [activeSdg, setActiveSdg] = useState(sdgTabs[0]);
    const [expandedAudience, setExpandedAudience] = useState(audiencePrograms[0]?.title ?? null);
    const [apiSdgCounts, setApiSdgCounts] = useState({});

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

    const handlePlayVideo = (index) => {
        setActiveVideoIndex(index);
        const aboutSection = document.getElementById("about");
        if (aboutSection) {
            aboutSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    const toggleAudience = useCallback((title) => {
        setExpandedAudience(prev => (prev === title ? null : title));
    }, []);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                // Initialize DB and Load Rows
                await initDb('/ngo_database.sqlite');
                const rows = await loadAllRows();
                console.log("Loaded SQLite Rows:", rows.length);

                // Transform SQLite Data to ProjectSubmission format
                const newProjects = [];
                const sdgCounts = {};

                rows.forEach((item, index) => {
                    const row = item.original || item; // Handle if loadAllRows returns wrapped object
                    const countryCode = row.countryCode ? row.countryCode.toUpperCase() : "UNKNOWN";
                    const coords = countryCentroids[countryCode];

                    // Parse SDGs
                    let sdgList = [];
                    if (row.sdgs) {
                        sdgList = String(row.sdgs).split(',').map(s => s.trim());
                    }

                    // Update Counts
                    sdgList.forEach(sdg => {
                        const key = sdg.replace(/^(SDG|Goal)\s*/i, "").trim();
                        sdgCounts[key] = (sdgCounts[key] || 0) + 1;
                    });

                    if (coords) {
                        newProjects.push({
                            projectId: `ngo-${row.id || index}`,
                            ownerId: "system",
                            projectName: row.organizationName || row.name || "Unknown NGO",
                            tagline: row.mission ? (row.mission.substring(0, 100) + "...") : (row.city || row.country || ""),
                            summary: row.mission || row.description || "",
                            sdgFocus: sdgList,
                            location: {
                                country: countryCode,
                                city: row.city
                            },
                            coordinates: {
                                latitude: coords[0],
                                longitude: coords[1]
                            }
                        });
                    }
                });

                setMapProjects(newProjects);
                setApiSdgCounts(sdgCounts);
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
        const grouped = {};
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

    const formatMetricValue = (value) => {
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

            <section className="relative isolate h-[90vh] w-full overflow-hidden bg-brand-teal200 flex flex-col">
                {/* Full Width Avatar Interface */}
                <div className="flex-1 w-full relative z-10">
                    <AvatarInterface />
                </div>
            </section>

            {/* About Us Video */}
            < section className="bg-brand-primary/5 py-24" id="about" >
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
                                                        <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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
            </section >

            {/* SDG Showcase */}
            < section className="bg-white py-16 sm:py-24" id="sdg-showcase" >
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

                                {/* Content Area - 3D Globe */}
                                <div className="bg-brand-midnight relative h-[600px] w-full overflow-hidden rounded-2xl border border-brand-white/10 shadow-2xl">
                                    <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10 max-w-xs">
                                        <span className="inline-flex items-center rounded-full bg-brand-teal100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-brand-primary mb-2">
                                            Focus Area
                                        </span>
                                        <h3 className="font-display text-2xl text-white mb-2">{activeSdg.name}</h3>
                                        <p className="text-sm text-brand-grey200 leading-relaxed">
                                            Visualizing {projectsBySdg[activeSdg.goal.replace("SDG ", "")]?.length || 0} initiatives worldwide.
                                        </p>
                                    </div>

                                    {/* Wrap Globe in Suspense for async model loading */}
                                    <Canvas camera={{ position: [0, 0, 4], fov: 45 }} className="h-full w-full">
                                        <Suspense fallback={<mesh><sphereGeometry args={[2, 32, 32]} /><meshStandardMaterial color="#555" /></mesh>}>
                                            <Globe3D
                                                projects={projectsBySdg[activeSdg.goal.replace("SDG ", "")] || []}
                                                activeSdg={activeSdg}
                                                onCountryClick={(cc) => console.log("Clicked country:", cc)}
                                            />
                                        </Suspense>
                                    </Canvas>
                                </div>
                            </div>
                        </div>
                    </FadeIn>
                </div>
            </section >

            {/* Who We Support */}
            < section className="bg-brand-teal100 py-24" id="solutions" >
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
                                                        <p className="font-medium text-brand-dark">{program.summary}</p>
                                                        <p>{program.detail}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </FadeIn>
                            );
                        })}
                    </div>
                </div>
            </section >

        </div >
    );
}
