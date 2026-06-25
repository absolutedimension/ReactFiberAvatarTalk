import { type CSSProperties, useEffect, useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, Marker, Sphere, Graticule } from "react-simple-maps";
import type { ProjectSubmission } from "../types/project";

const GEO_JSON_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface ProjectMapProps {
  projects: ProjectSubmission[];
  activeOwnerId?: string;
  showHeader?: boolean;
  className?: string;
  mapContainerClassName?: string;
  mapWidth?: number;
  mapHeight?: number;
  mapScale?: number;
  showEmptyState?: boolean;
  mapStyle?: CSSProperties;
}

interface MarkerData {
  project: ProjectSubmission;
  coordinates: [number, number];
  isActive: boolean;
}

type ParticleStyle = CSSProperties & {
  "--particle-dx"?: string;
  "--particle-dy"?: string;
};

const usePrefersReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(media.matches);
    update();
    if (media.addEventListener) {
      media.addEventListener("change", update);
    } else {
      media.addListener(update);
    }
    return () => {
      if (media.removeEventListener) {
        media.removeEventListener("change", update);
      } else {
        media.removeListener(update);
      }
    };
  }, []);

  return prefersReducedMotion;
};

const ParticleField: React.FC = () => {
  const reduceMotion = usePrefersReducedMotion();
  const particles = useMemo(() => {
    const count = 14;
    return Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2;
      const orbitRadius = 160 + (index % 4) * 24;
      return {
        size: index % 3 === 0 ? 8 : 5,
        duration: 18 + (index % 5) * 4,
        delay: -index * 1.1,
        dx: Math.cos(angle) * orbitRadius,
        dy: Math.sin(angle) * (orbitRadius * 0.55),
        opacity: 0.35 + (index % 3) * 0.15,
        color: index % 2 === 0 ? "rgba(90, 122, 138, 0.5)" : "rgba(74, 106, 122, 0.45)"
      };
    });
  }, []);

  if (reduceMotion) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0">
      {particles.map((particle, index) => {
        const style: ParticleStyle = {
          width: `${particle.size}px`,
          height: `${particle.size}px`,
          left: "50%",
          top: "50%",
          marginLeft: `${-particle.size / 2}px`,
          marginTop: `${-particle.size / 2}px`,
          backgroundColor: particle.color,
          opacity: 0,
          borderRadius: "9999px",
          animation: `particle-drift ${particle.duration}s ease-in-out ${particle.delay}s infinite`,
          "--particle-dx": `${particle.dx}px`,
          "--particle-dy": `${particle.dy}px`
        };

        return <span key={index} className="absolute blur-[1px]" style={style} />;
      })}
    </div>
  );
};

export const ProjectMap: React.FC<ProjectMapProps> = ({
  projects,
  activeOwnerId,
  showHeader = true,
  className,
  mapContainerClassName,
  mapWidth = 600,
  mapHeight = 600,
  mapScale = 280,
  showEmptyState = true,
  mapStyle
}) => {
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [rotation, setRotation] = useState<[number, number, number]>([0, 0, 0]);
  const [isPaused, setIsPaused] = useState(false);

  const markers: MarkerData[] = useMemo(() => {
    return projects
      .filter(project => project.coordinates?.longitude != null && project.coordinates?.latitude != null)
      .map(project => ({
        project,
        coordinates: [project.coordinates!.longitude, project.coordinates!.latitude] as [number, number],
        isActive: project.ownerId === activeOwnerId
      }));
  }, [projects, activeOwnerId]);

  const hoveredProject = markers.find(marker => marker.project.projectId === hoveredProjectId);
  const containerClasses = ["flex flex-col gap-4", className].filter(Boolean).join(" ");
  const mapWrapperClass = ["relative w-full h-full", mapContainerClassName ?? "overflow-hidden"]
    .filter(Boolean)
    .join(" ");

  // Animate globe rotation
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setRotation(prev => [prev[0] + 0.5, prev[1], prev[2]]);
    }, 50); // Update every 50ms for smooth rotation

    return () => clearInterval(interval);
  }, [isPaused]);

  // Pause when hovering over markers
  const handleMarkerEnter = (projectId: string) => {
    setHoveredProjectId(projectId);
    setIsPaused(true);
  };

  const handleMarkerLeave = () => {
    setHoveredProjectId(null);
    setIsPaused(false);
  };

  return (
    <div className={containerClasses}>
      {showHeader && (
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-secondary">Global footprint</p>
          </div>
          <span className="text-xs font-semibold text-brand-grey500">
            {markers.length ? `${markers.length} location${markers.length === 1 ? "" : "s"}` : "Locations pending"}
          </span>
        </div>
      )}

      <div className={mapWrapperClass} style={{ position: "relative", width: "100%", height: "100%", minHeight: "400px" }}>
        <ParticleField />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="h-[140%] w-[90%] rounded-full border border-brand-primary/10 opacity-20 blur-3xl"
            style={{ animation: "orbit-rotate 60s linear infinite" }}
          />
        </div>
        <div 
          className="w-full h-full flex items-center justify-center"
          style={{ 
            overflow: "hidden",
            aspectRatio: "1 / 1"
          }}
        >
          <div
            className="w-full h-full rounded-full overflow-hidden"
            style={{
              background: "radial-gradient(circle at 30% 30%, rgba(208, 224, 232, 0.3), rgba(232, 244, 252, 0.8))"
            }}
          >
            <ComposableMap
              projection="geoOrthographic"
              projectionConfig={{ 
                scale: mapScale,
                center: [0, 0],
                rotate: rotation
              }}
              width={mapWidth}
              height={mapHeight}
              className="text-brand-grey500"
              style={{
                ...(mapStyle ?? { width: "100%", height: "100%" }),
                maxWidth: "100%",
                maxHeight: "100%",
                overflow: "hidden",
                transition: isPaused ? "none" : "transform 0.05s linear"
              }}
              viewBox={`0 0 ${mapWidth} ${mapHeight}`}
              preserveAspectRatio="xMidYMid meet"
            >
            <Sphere stroke="#0178A8" strokeWidth={1.5} fill="#E8F4FC" id="sphere" />
            <Graticule stroke="#B3E3F5" strokeWidth={0.5} opacity={0.3} />
          <Geographies geography={GEO_JSON_URL}>
            {({ geographies }: { geographies: Array<Record<string, unknown>> }) =>
              geographies.map((geo: any) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#019CDA"
                  stroke="#0178A8"
                  strokeWidth={0.8}
                  style={{
                    default: { outline: "none" },
                    hover: { outline: "none", fill: "#0178A8", transition: "fill 0.2s" },
                    pressed: { outline: "none" }
                  }}
                />
              ))
            }
          </Geographies>
          {markers.map(({ project, coordinates, isActive }, index) => {
            const baseRadius = isActive ? 8 : 6;
            const delay = `${(index % 6) * 0.6}s`;
            
            // Blue theme colors matching logo
            const colors = [
              "#019CDA", // Primary blue
              "#0178A8", // Secondary blue
              "#4ECDC4", // Teal accent
              "#45B7D1", // Light blue
              "#85C1E2", // Sky blue
              "#B3E3F5", // Light teal
              "#52BE80", // Green accent
              "#6B8A9A", // Blue-grey
              "#80A8B8", // Soft blue
              "#A0B8C8"  // Light blue-grey
            ];
            const markerColor = colors[index % colors.length];
            const isActiveColor = isActive ? "#019CDA" : markerColor;
            
            return (
            <Marker
              key={project.projectId}
              coordinates={coordinates}
              onMouseEnter={() => handleMarkerEnter(project.projectId)}
              onMouseLeave={handleMarkerLeave}
            >
              <circle
                r={isActive ? baseRadius + 3 : baseRadius + 2}
                fill="none"
                stroke={isActiveColor}
                strokeWidth={isActive ? 3 : 2.5}
                strokeOpacity={0.3}
                style={{
                  animation: `pulse-glow ${isActive ? 2.5 : 3.5}s ease-out ${delay} infinite`
                }}
              />
              <circle
                r={isActive ? baseRadius + 1 : baseRadius}
                fill={isActiveColor}
                stroke="#FFFFFF"
                strokeWidth={isActive ? 2.5 : 2}
                opacity={1}
              />
              <circle
                r={isActive ? baseRadius - 2 : baseRadius - 1.5}
                fill="#FFFFFF"
                opacity={0.8}
              />
            </Marker>
          );
          })}
        </ComposableMap>
          </div>
        </div>
            {hoveredProject && (
              <div className="pointer-events-none absolute bottom-6 left-6 w-80 rounded-xl border border-white/10 bg-slate-900/90 p-5 text-sm text-white backdrop-blur-md shadow-2xl ring-1 ring-black/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brand-primary">Project Highlight</span>
                  {hoveredProject.project.location.country && (
                    <span className="rounded-full bg-brand-primary/20 px-2 py-0.5 text-[10px] font-medium text-brand-primary border border-brand-primary/20">
                      {hoveredProject.project.location.country}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white leading-tight mb-1">
                  {hoveredProject.project.projectName}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                  {hoveredProject.project.tagline}
                </p>
                
                <div className="flex flex-wrap gap-1.5">
                  {hoveredProject.project.sdgFocus.slice(0, 3).map((sdg, i) => (
                    <span key={i} className="inline-flex items-center rounded-md bg-white/10 px-2 py-1 text-[10px] font-medium text-slate-200 border border-white/5">
                      {sdg.replace(/["']/g, "")}
                    </span>
                  ))}
                  {hoveredProject.project.sdgFocus.length > 3 && (
                    <span className="inline-flex items-center rounded-md bg-white/10 px-2 py-1 text-[10px] font-medium text-slate-200 border border-white/5">
                      +{hoveredProject.project.sdgFocus.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}
      </div>

          {!markers.length && showEmptyState && (
            <p className="rounded-2xl bg-brand-white/80 p-4 text-sm text-brand-grey500">
          We’re collecting precise locations for projects right now. Once teams add city details, you’ll see them sparkle
          on the global map.
        </p>
      )}
    </div>
  );
};
