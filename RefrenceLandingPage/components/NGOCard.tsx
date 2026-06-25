import { useState } from "react";
import { ChevronDown, ChevronUp, Globe, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface NGOData {
    id: string;
    name: string;
    mission: string;
    region?: string;
    country?: string;
    themes?: string[];
    sdgs?: number[];
}

interface NGOCardProps {
    ngo: NGOData;
}

export function NGOCard({ ngo }: NGOCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="w-full bg-white rounded-xl border border-brand-grey200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                    <h3 className="font-display text-lg font-bold text-brand-dark leading-tight">
                        {ngo.name}
                    </h3>
                    {ngo.country && (
                        <Badge variant="secondary" className="bg-brand-teal100 text-brand-primary text-xs shrink-0">
                            {ngo.country}
                        </Badge>
                    )}
                </div>

                <p className="text-sm text-brand-grey600 line-clamp-2">
                    {ngo.mission}
                </p>

                <div className="flex flex-wrap gap-2 text-xs text-brand-grey500">
                    {ngo.region && (
                        <div className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {ngo.region}
                        </div>
                    )}
                    {ngo.themes && ngo.themes.length > 0 && (
                        <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {ngo.themes[0]}
                            {ngo.themes.length > 1 && ` +${ngo.themes.length - 1}`}
                        </div>
                    )}
                </div>
            </div>

            {/* Expandable Details */}
            {isExpanded && (
                <div className="px-4 pb-4 pt-0 space-y-4 border-t border-brand-grey100 mt-2 pt-3 bg-brand-grey50/50">
                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-grey500 mb-1">Mission</h4>
                        <p className="text-sm text-brand-dark leading-relaxed">
                            {ngo.mission}
                        </p>
                    </div>

                    {ngo.sdgs && ngo.sdgs.length > 0 && (
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-grey500 mb-2">SDG Focus</h4>
                            <div className="flex flex-wrap gap-1">
                                {ngo.sdgs.map((sdg) => (
                                    <Badge key={sdg} variant="outline" className="bg-white border-brand-primary/20 text-brand-primary text-xs">
                                        SDG {sdg}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {ngo.themes && ngo.themes.length > 0 && (
                        <div>
                             <h4 className="text-xs font-bold uppercase tracking-wider text-brand-grey500 mb-2">Thematic Areas</h4>
                             <div className="flex flex-wrap gap-1">
                                {ngo.themes.map((theme) => (
                                    <span key={theme} className="inline-flex items-center rounded-full bg-brand-grey100 px-2 py-1 text-xs font-medium text-brand-grey700">
                                        {theme}
                                    </span>
                                ))}
                             </div>
                        </div>
                    )}
                </div>
            )}

            <div className="px-2 pb-2">
                <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full text-xs text-brand-primary hover:text-brand-secondary hover:bg-brand-teal100/50 h-8"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    {isExpanded ? (
                        <>Show Less <ChevronUp className="ml-1 h-3 w-3" /></>
                    ) : (
                        <>View Details <ChevronDown className="ml-1 h-3 w-3" /></>
                    )}
                </Button>
            </div>
        </div>
    );
}
