import { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

export function HotelMap({ heightClass = 'h-[420px]' }: { heightClass?: string }) {
  const { cmsContent } = useHotel();
  const [infoOpen, setInfoOpen] = useState(true);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const position = {
    lat: Number(cmsContent.contact.mapLat) || 6.4281,
    lng: Number(cmsContent.contact.mapLng) || 3.4219,
  };

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}`;

  if (!apiKey) {
    return (
      <div
        className={`${heightClass} w-full bg-[#0F1F3D] border border-[#C5A25D]/25 text-[#FCFBF8] flex flex-col items-center justify-center p-8 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#C5A25D] mb-3" />
        <p className="font-serif text-2xl mb-2">JOPRESTEP HOTELS LIMITED</p>
        <p className="text-sm text-slate-300 max-w-md mb-4">
          {cmsContent.contact.address}, {cmsContent.contact.cityCountry}
        </p>
        <p className="text-xs text-slate-400 mb-5">
          Interactive Google Map activates automatically once VITE_GOOGLE_MAPS_API_KEY is configured.
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C5A25D] text-[#081224] text-xs font-semibold hover:bg-[#D5B679] transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Open Directions in Google Maps</span>
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className={`${heightClass} w-full border border-[#081224]/15 overflow-hidden bg-[#0F1F3D]`}>
        <APIProvider apiKey={apiKey} language="en" region="NG">
          <GoogleMap
            defaultCenter={position}
            center={position}
            defaultZoom={14}
            mapId="DEMO_MAP_ID"
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <AdvancedMarker
              position={position}
              title="JOPRESTEP HOTELS LIMITED"
              onClick={() => setInfoOpen(true)}
            >
              <Pin background="#081224" borderColor="#C5A25D" glyphColor="#DFC388" />
            </AdvancedMarker>

            {infoOpen && (
              <InfoWindow position={position} onCloseClick={() => setInfoOpen(false)}>
                <div className="p-1 text-[#081224] max-w-[220px]">
                  <p className="font-serif font-semibold text-base leading-tight">
                    JOPRESTEP HOTELS LIMITED
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{cmsContent.contact.address}</p>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-xs font-semibold text-[#A68545] underline"
                  >
                    Get Directions
                  </a>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
      {cmsContent.contact.mapIsPlaceholder && (
        <p className="text-xs text-slate-500">
          Map pin currently shows editable placeholder coordinates ({position.lat.toFixed(4)},{' '}
          {position.lng.toFixed(4)}). Update the confirmed hotel address and GPS coordinates in the
          Admin Content Studio.
        </p>
      )}
    </div>
  );
}
