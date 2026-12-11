// import React, { useEffect, useState } from 'react';
// import {
//   IoArrowBack,
//   IoWarningOutline
// } from 'react-icons/io5';
// import { useNavigate, useParams } from 'react-router-dom';

// export default function VideoPlayer({
//   movieDetails = {},
//   setIsPlayingVideo,
//   tybe = 'movie'
// }) {
//   const { imdb_id, id, title, name } = movieDetails;

//   const {
//     SeasonNum = 1,
//     EpisodeNum = 1,
//     id: routeId
//   } = useParams();

//   const seriesId = routeId || id;

//   const [isLoading, setIsLoading] = useState(true);

//   const navigate = useNavigate();

//   const currentEmbedUrl =
//     tybe === 'tv'
//       ? `https://vaplayer.ru/embed/tv/${seriesId}/${SeasonNum}/${EpisodeNum}`
//       : `https://vaplayer.ru/embed/movie/${imdb_id || id}`;

//   useEffect(() => {
//     setIsLoading(true);
//   }, [SeasonNum, EpisodeNum, seriesId]);

//   const handleBack = () => {
//     if (tybe === 'tv') {
//       navigate(`/watch/tv/${seriesId}/Season/${SeasonNum}`);
//     } else {
//       setIsPlayingVideo(false);
//     }
//   };

//   if (!imdb_id && !id && !seriesId) {
//     return (
//       <div className="flex flex-col items-center justify-center p-12 bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800 text-center max-w-lg mx-auto my-8">

//         <IoWarningOutline className="text-5xl text-amber-500 mb-3 animate-pulse" />

//         <h3 className="text-xl font-bold text-white mb-1">
//           Source Unavailable
//         </h3>

//         <p className="text-zinc-400 text-sm mb-6">
//           Unable to find streaming IDs for this media.
//         </p>

//         <button
//           onClick={handleBack}
//           className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition text-sm font-medium"
//         >
//           Go Back
//         </button>

//       </div>
//     );
//   }

//   return (
//     <div className="w-full">

//       {/* Header */}
//       <div className="flex flex-wrap items-center justify-between gap-3 mb-4">

//         <div className="flex items-center gap-3">

//           <button
//             onClick={handleBack}
//             className="flex items-center gap-2 px-3 py-2 bg-zinc-800/80 hover:bg-zinc-700 active:scale-95 text-zinc-200 hover:text-white rounded-xl transition-all text-sm font-medium border border-zinc-700/50 shadow-sm"
//           >
//             <IoArrowBack className="text-lg" />
//             <span>Back</span>
//           </button>

//           <div>
//             <h2 className="text-white font-bold text-base md:text-lg tracking-wide truncate max-w-[200px] md:max-w-md">
//               {title || name || (tybe === 'tv' ? 'TV Series' : 'Movie')}
//             </h2>

//             {tybe === 'tv' && (
//               <span className="text-xs text-red-400 font-medium">
//                 Season {SeasonNum} • Episode {EpisodeNum}
//               </span>
//             )}
//           </div>

//         </div>

//       </div>

//       {/* Video Player */}
//       <div className="relative group">

//         <div className="absolute -inset-1 bg-gradient-to-r from-red-600/30 via-purple-600/20 to-blue-600/30 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition duration-1000 -z-10" />

//         <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-zinc-800/80 shadow-2xl">

//           {isLoading && (
//             <div className="absolute inset-0 bg-black flex items-center justify-center z-10 pointer-events-none">
//               <div className="w-14 h-14 border-4 border-zinc-800 border-t-red-600 rounded-full animate-spin" />
//             </div>
//           )}

//           <iframe
//             src={currentEmbedUrl}
//             className="w-full h-full border-0 block bg-black"
//             allowFullScreen
//             allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
//             referrerPolicy="no-referrer"
//             loading="eager"
//             onLoad={() => setIsLoading(false)}
//           />

//         </div>
//       </div>

//     </div>
//   );
// }


import React, { useEffect, useMemo, useState } from 'react';
import {
  IoArrowBack,
  IoWarningOutline,
  IoServerOutline
} from 'react-icons/io5';

import { useNavigate, useParams } from 'react-router-dom';

export default function VideoPlayer({
  movieDetails = {},
  setIsPlayingVideo,
  tybe = 'movie'
}) {
  const { imdb_id, id, title, name } = movieDetails;

  const {
    SeasonNum = 1,
    EpisodeNum = 1,
    id: routeId
  } = useParams();

  const seriesId = routeId || id;
  const mediaId = imdb_id || seriesId || id;

  const navigate = useNavigate();

  const [activeServer, setActiveServer] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // All provider URLs are constructed from the same media ID.
  const servers = useMemo(() => {
    const movie = tybe === 'movie';

  
    const bingeUrl = movie
      ? `https://bingeapi.st/embed/movie/${mediaId}`
      : `https://bingeapi.st/embed/tv/${mediaId}/${SeasonNum}/${EpisodeNum}`;

  const vaplayerUrl = movie
      ? `https://vaplayer.ru/embed/movie/${imdb_id || id}`
      : `https://vaplayer.ru/embed/tv/${seriesId}/${SeasonNum}/${EpisodeNum}`;

    const vidsrcUrl = movie
      ? `https://vidsrc.sh/embed/movie/${mediaId}`
      : `https://vidsrc.sh/embed/tv/${mediaId}/${SeasonNum}/${EpisodeNum}`;

    const viduki1 = movie
      ? `https://www.viduki.net/1/movie/${mediaId}`
      : `https://www.viduki.net/1/tv/${mediaId}/${SeasonNum}/${EpisodeNum}`;

    const viduki2 = movie
      ? `https://www.viduki.net/2/movie/${mediaId}`
      : `https://www.viduki.net/2/tv/${mediaId}/${SeasonNum}/${EpisodeNum}`;

    const viduki3 = movie
      ? `https://www.viduki.net/3/movie/${mediaId}`
      : `https://www.viduki.net/3/tv/${mediaId}/${SeasonNum}/${EpisodeNum}`;

    const viduki4 = movie
      ? `https://www.viduki.net/4/movie/${mediaId}`
      : `https://www.viduki.net/4/tv/${mediaId}/${SeasonNum}/${EpisodeNum}`;

    return [
      
      {
        name: 'BingeAPI',
        url: bingeUrl,
        description: '12 advertised internal servers'
      },{
        name: 'Vaplayer',
        url: vaplayerUrl,
        description: 'Original server'
      },
      {
        name: 'VidSrc',
        url: vidsrcUrl,
        description: 'Alternative player'
      },
      {
        name: 'Viduki 1',
        url: viduki1,
        description: 'Multi Server'
      },
      {
        name: 'Viduki 2',
        url: viduki2,
        description: 'Multi Language'
      },
      {
        name: 'Viduki 3',
        url: viduki3,
        description: 'Multi Embeds'
      },
      {
        name: 'Viduki 4',
        url: viduki4,
        description: 'Premium Embeds'
      }
    ];
  }, [
    tybe,
    imdb_id,
    id,
    seriesId,
    mediaId,
    SeasonNum,
    EpisodeNum
  ]);

  const currentServer = servers[activeServer];

  useEffect(() => {
    setActiveServer(0);
    setIsLoading(true);
  }, [mediaId, tybe, SeasonNum, EpisodeNum]);

  const handleServerChange = (index) => {
    if (index === activeServer) return;

    setIsLoading(true);
    setActiveServer(index);
  };

  const handleBack = () => {
    if (tybe === 'tv') {
      navigate(`/watch/tv/${seriesId}/Season/${SeasonNum}`);
    } else {
      setIsPlayingVideo(false);
    }
  };

  if (!mediaId) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-zinc-900/60 rounded-2xl border border-zinc-800 text-center max-w-lg mx-auto my-8">

        <IoWarningOutline className="text-5xl text-amber-500 mb-3" />

        <h3 className="text-xl font-bold text-white mb-1">
          Source Unavailable
        </h3>

        <p className="text-zinc-400 text-sm mb-6">
          Unable to find streaming IDs for this media.
        </p>

        <button
          onClick={handleBack}
          className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition"
        >
          Go Back
        </button>

      </div>
    );
  }

  return (
    <div className="w-full">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">

        <div className="flex items-center gap-3">

          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-3 py-2 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl transition-all text-sm font-medium border border-zinc-700/50"
          >
            <IoArrowBack className="text-lg" />
            <span>Back</span>
          </button>

          <div>
            <h2 className="text-white font-bold text-base md:text-lg tracking-wide truncate max-w-[200px] md:max-w-md">
              {title || name || 'Video'}
            </h2>

            {tybe === 'tv' && (
              <span className="text-xs text-red-400 font-medium">
                Season {SeasonNum} • Episode {EpisodeNum}
              </span>
            )}
          </div>

        </div>

      </div>

      {/* Player */}
      <div className="relative group">

        <div className="absolute -inset-1 bg-gradient-to-r from-red-600/30 via-purple-600/20 to-blue-600/30 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition duration-1000 -z-10" />

        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-zinc-800/80 shadow-2xl">

          {isLoading && (
            <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-10 pointer-events-none">
              <div className="w-14 h-14 border-4 border-zinc-800 border-t-red-600 rounded-full animate-spin" />

              <p className="text-zinc-400 text-sm mt-4">
                Loading {currentServer?.name}...
              </p>
            </div>
          )}

          <iframe
            key={currentServer?.url}
            src={currentServer?.url}
            title={`${title || name || 'Video'} - ${currentServer?.name}`}
            className="w-full h-full border-0 block bg-black"
            allowFullScreen
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            referrerPolicy="no-referrer"
            loading="eager"
            onLoad={() => setIsLoading(false)}
          />

        </div>
      </div>

      {/* Server Selection */}
      <div className="mt-5">

        <div className="flex items-center justify-between mb-3">

          <div className="flex items-center gap-2">
            <IoServerOutline className="text-red-500 text-lg" />

            <h3 className="text-white font-bold text-sm">
              Select a Server
            </h3>
          </div>

          <span className="text-xs text-zinc-500">
            {servers.length} options
          </span>

        </div>

        <div className="flex flex-wrap gap-2">

          {servers.map((server, index) => (
            <button
              key={server.name}
              onClick={() => handleServerChange(index)}
              className={`flex flex-col items-start px-4 py-2.5 rounded-xl border transition-all duration-200 ${
                activeServer === index
                  ? 'bg-red-600/15 border-red-500 text-white shadow-lg shadow-red-600/10'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
              }`}
            >

              <span className="flex items-center gap-2 text-sm font-semibold">
                {server.name}

                {activeServer === index && (
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                )}
              </span>

              <span className="text-[10px] opacity-70 mt-1">
                {server.description}
              </span>

            </button>
          ))}

        </div>

        <div className="mt-4 px-4 py-3 bg-zinc-900/70 border border-zinc-800 rounded-xl">

          <p className="text-xs text-zinc-400">
            Currently selected:
            <span className="text-white font-semibold ml-2">
              {currentServer?.name}
            </span>
          </p>

        </div>

      </div>

    </div>
  );
}
