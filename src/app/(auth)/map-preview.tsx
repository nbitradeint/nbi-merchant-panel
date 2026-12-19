// "use client";

// import { useCallback, useState } from "react";
// import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

// const containerStyle = {
//   width: "100%",
//   height: "320px",
//   borderRadius: "12px",
// };

// const defaultCenter = {
//   lat: 23.8103,
//   lng: 90.4125,
// };

// export function UserLocationMap() {
//   const apiKey = "AIzaSyAdznG_wpszIuufRum1dmkkucPAZtiL2V8";

//   const { isLoaded, loadError } = useJsApiLoader({
//     id: "nbi-google-map-script",
//     googleMapsApiKey: apiKey,
//   });

//   const [isOpen, setIsOpen] = useState(false);
//   const [map, setMap] = useState<google.maps.Map | null>(null);
//   const [userLocation, setUserLocation] = useState<{
//     lat: number;
//     lng: number;
//   } | null>(null);
//   const [locating, setLocating] = useState(false);
//   const [errorMsg, setErrorMsg] = useState("");

//   const onLoad = useCallback((mapInstance: google.maps.Map) => {
//     setMap(mapInstance);
//   }, []);

//   const onUnmount = useCallback(() => {
//     setMap(null);
//   }, []);

//   const handleGetCurrentLocation = () => {
//     setIsOpen(true);
//     setErrorMsg("");

//     if (!navigator.geolocation) {
//       setErrorMsg("আপনার ব্রাউজার লোকেশন সাপোর্ট করে না।");
//       return;
//     }

//     setLocating(true);

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const coords = {
//           lat: position.coords.latitude,
//           lng: position.coords.longitude,
//         };

//         setUserLocation(coords);
//         setLocating(false);

//         if (map) {
//           map.panTo(coords);
//           map.setZoom(16);
//         }
//       },
//       (err) => {
//         setLocating(false);
//         if (err.code === err.PERMISSION_DENIED) {
//           setErrorMsg(
//             "লোকেশন পারমিশন ডিনাই করা হয়েছে। ব্রাউজার সেটিংস থেকে লোকেশন চালু করুন।"
//           );
//         } else {
//           setErrorMsg("বর্তমান লোকেশন খুঁজে পাওয়া যায়নি। আবার চেষ্টা করুন।");
//         }
//       },
//       {
//         enableHighAccuracy: true,
//         timeout: 10000,
//         maximumAge: 0,
//       }
//     );
//   };

//   return (
//     <div className="mt-5 border-t border-slate-200/80 pt-4">
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <button
//           type="button"
//           onClick={handleGetCurrentLocation}
//           disabled={locating}
//           className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           <span>📍</span>
//           <span>
//             {locating ? "লোকেশন খোঁজা হচ্ছে..." : "আমার বর্তমান লোকেশন দেখুন"}
//           </span>
//         </button>

//         {userLocation && (
//           <span className="text-[11px] font-medium text-slate-600">
//             {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
//           </span>
//         )}
//       </div>

//       {errorMsg && (
//         <p className="mt-2.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
//           {errorMsg}
//         </p>
//       )}

//       {isOpen && (
//         <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
//           {!apiKey ? (
//             <p className="p-4 text-xs text-red-600">
//               <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> সেট করা নেই।
//             </p>
//           ) : loadError ? (
//             <p className="p-4 text-xs text-red-600">
//               Google Maps লোড করা যায়নি। API Key এবং Maps JavaScript API চেক করুন।
//             </p>
//           ) : !isLoaded ? (
//             <p className="p-4 text-xs text-slate-500">ম্যাপ লোড হচ্ছে...</p>
//           ) : (
//             <GoogleMap
//               mapContainerStyle={containerStyle}
//               center={userLocation ?? defaultCenter}
//               zoom={userLocation ? 16 : 12}
//               onLoad={onLoad}
//               onUnmount={onUnmount}
//               options={{
//                 streetViewControl: false,
//                 mapTypeControl: false,
//               }}
//             >
//               {userLocation && (
//                 <Marker
//                   position={userLocation}
//                   title="আপনার বর্তমান লোকেশন"
//                 />
//               )}
//             </GoogleMap>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

//   const apiKey = "AIzaSyDNaKpwxwwzAp6CkykI_2sX22IlX5RPaks";
//   const mapId = "nbi-admin-map";
//   /   const apiKey ager= "AIzaSyAdznG_wpszIuufRum1dmkkucPAZtiL2V8" ;






"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";

const LIBRARIES: ("marker")[] = ["marker"];

const containerStyle = {
  width: "100%",
  height: "320px",
  borderRadius: "12px",
};

const defaultCenter = {
  lat: 23.8103,
  lng: 90.4125,
};

export function UserLocationMap() {



  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID ?? "";

  const { isLoaded, loadError } = useJsApiLoader({
    id: "nbi-google-map-script",
    googleMapsApiKey: apiKey,
    libraries: LIBRARIES,
  });

  const [isOpen, setIsOpen] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(
    null
  );
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [address, setAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    if (markerRef.current) {
      markerRef.current.map = null;
      markerRef.current = null;
    }
    setMap(null);
  }, []);

  const fetchAddressFromCoords = useCallback(
    (coords: { lat: number; lng: number }) => {
      if (!window.google?.maps?.Geocoder) {
        setAddress("ঠিকানা লোড করা যায়নি।");
        return;
      }

      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: coords }, (results, status) => {
        if (status === "OK" && results && results[0]) {
          setAddress(results[0].formatted_address);
        } else {
          setAddress("ঠিকানা পাওয়া যায়নি");
        }
      });
    },
    []
  );

  useEffect(() => {
    if (!isLoaded || !map || !userLocation) return;

    const { AdvancedMarkerElement } = google.maps.marker;

    if (!markerRef.current) {
      markerRef.current = new AdvancedMarkerElement({
        map,
        position: userLocation,
        title: address || "আপনার বর্তমান লোকেশন",
      });
    } else {
      markerRef.current.position = userLocation;
      markerRef.current.title = address || "আপনার বর্তমান লোকেশন";
      markerRef.current.map = map;
    }

    map.panTo(userLocation);
    map.setZoom(16);
  }, [isLoaded, map, userLocation, address]);

  const handleGetCurrentLocation = () => {
    setIsOpen(true);
    setErrorMsg("");
    setAddress("");

    if (!navigator.geolocation) {
      setErrorMsg("আপনার ব্রাউজার লোকেশন সাপোর্ট করে না।");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setUserLocation(coords);
        fetchAddressFromCoords(coords);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMsg(
            "লোকেশন পারমিশন ডিনাই করা হয়েছে। ব্রাউজার সেটিংস থেকে লোকেশন চালু করুন।"
          );
        } else {
          setErrorMsg("বর্তমান লোকেশন খুঁজে পাওয়া যায়নি। আবার চেষ্টা করুন।");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="mt-5 border-t border-slate-200/80 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>📍</span>
          <span>
            {locating ? "লোকেশন খোঁজা হচ্ছে..." : "আমার বর্তমান লোকেশন দেখুন"}
          </span>
        </button>

        {userLocation && (
          <span className="text-[11px] font-medium text-slate-600">
            Lat: {userLocation.lat.toFixed(5)}, Lng: {userLocation.lng.toFixed(5)}
          </span>
        )}
      </div>

      {userLocation && (
        <div className="mt-2.5 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-slate-700">
          <p className="font-semibold text-emerald-900">
            ঠিকানা: {address || "ঠিকানা খোঁজা হচ্ছে..."}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Latitude: {userLocation.lat.toFixed(6)} · Longitude:{" "}
            {userLocation.lng.toFixed(6)}
          </p>
        </div>
      )}

      {errorMsg && (
        <p className="mt-2.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
          {errorMsg}
        </p>
      )}

      {isOpen && (
        <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {!apiKey ? (
            <p className="p-4 text-xs text-red-600">
              <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> সেট করা নেই।
            </p>
          ) : loadError ? (
            <p className="p-4 text-xs text-red-600">
              Google Maps লোড করা যায়নি। API Key এবং Maps JavaScript API চেক করুন।
            </p>
          ) : !isLoaded ? (
            <p className="p-4 text-xs text-slate-500">ম্যাপ লোড হচ্ছে...</p>
          ) : (
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={userLocation ?? defaultCenter}
              zoom={userLocation ? 16 : 12}
              onLoad={onLoad}
              onUnmount={onUnmount}
              options={{
                mapId: mapId || undefined,
                streetViewControl: false,
                mapTypeControl: false,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}