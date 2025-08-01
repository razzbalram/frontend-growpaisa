import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Modal from 'react-modal';

Modal.setAppElement('#root'); // Important for accessibility

function FeatureBox(props) {
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { isAuthenticated, userData } = useAuth();
  const navigate = useNavigate();

  const handleExternalLink = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect_campaign_id=${props.id}`);
      return;
    }
    setShowModal(true); // Show journey before redirect
  };

  const openLinkNow = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.growwpaisa.com/click/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userData.user_id,
          campaign_id: props.id,
          base_url: props.link,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.campaignUrl) throw new Error('URL error');
      window.open(data.campaignUrl, '_blank');
    } catch (err) {
      alert('Could not generate campaign link. Try again later.');
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setShowModal(true); // Show journey before sharing
  };

  // Safely format the journey or steps text with null check
  const formatJourney = (text) => {
    if (!text) return [];
    return text.split('\n').map((line, index) => {
      const [title, description] = line.split(': ');
      return { id: index, title, description };
    });
  };

  // Dynamic emoji mapping based on step title
  const getEmoji = (title) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('login') || lowerTitle.includes('log in')) return '📱';
    if (lowerTitle.includes('download') || lowerTitle.includes('open')) return '📲';
    if (lowerTitle.includes('kyc') || lowerTitle.includes('authentication')) return '🆔';
    if (lowerTitle.includes('funds') || lowerTitle.includes('transfer')) return '💸';
    if (lowerTitle.includes('trade') || lowerTitle.includes('invest')) return '📈';
    if (lowerTitle.includes('portfolio') || lowerTitle.includes('track')) return '📊';
    if (lowerTitle.includes('withdraw') || lowerTitle.includes('save')) return '💰';
    if (lowerTitle.includes('share') || lowerTitle.includes('link')) return '🔗';
    if (lowerTitle.includes('create') || lowerTitle.includes('build')) return '🛠️';
    if (lowerTitle.includes('adjust') || lowerTitle.includes('weights')) return '⚖️';
    return '✅'; // Default emoji
  };

  return (
    <div
      className="flex flex-wrap justify-center max-w-full mb-8 font-nunito relative group"
      onMouseEnter={() => setShowPreview(true)}
      onMouseLeave={() => setShowPreview(false)}
    >
      {/* Feature Card */}
      <div className="bg-white border-2 border-sky-200 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-sky-300 m-4 transform group-hover:-translate-y-2">
        <div className="relative w-full h-48 flex items-center justify-center bg-gradient-to-t from-sky-50 to-white">
          <img
            src={props.image}
            alt={props.title}
            className="object-cover w-64 h-40 rounded-lg p-2 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-2 right-2 bg-sky-200 text-sky-800 text-xs px-2 py-1 rounded-full">
            New
          </div>
        </div>
        <div className="p-4 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text">
            {props.title}
          </h2>
          <p className="text-lg text-gray-600 mt-2 line-clamp-2">{props.text}</p>
          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={handleExternalLink}
              disabled={loading}
              className="bg-gradient-to-r from-sky-500 to-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:from-sky-600 hover:to-blue-600 disabled:opacity-50 transition-all duration-200"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading...
                </span>
              ) : (
                'Install'
              )}
            </button>
            <button
              onClick={handleShare}
              className="bg-gradient-to-r from-green-500 to-teal-500 text-white font-semibold py-2 px-4 rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-200"
            >
              Share
            </button>
          </div>
        </div>
      </div>

      {/* Preview Tooltip (Below the Card) */}
      {showPreview && (
        <div className="absolute bottom-[-130px] left-1/2 transform -translate-x-1/2 w-96 bg-white bg-opacity-90 border border-sky-200 shadow-lg rounded-lg p-4 text-center z-10 transition-all duration-300 ease-in-out flex flex-col items-center group-hover:opacity-100 opacity-0 group-hover:bottom-[-120px]">
          <div className="absolute top-[-10px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[10px] border-r-[10px] border-b-[10px] border-l-transparent border-r-transparent border-b-sky-200"></div>
          <div className="text-sky-800 font-medium mb-2 flex items-center gap-1">
            <span>📋</span> Campaign Steps
          </div>
          {(props.journey?.split('\n') || []).slice(0, 2).map((step, idx) => (
            <div key={idx} className="text-sky-700 text-sm mb-1 flex items-center gap-1">
              <span>✅</span> {step}
            </div>
          ))}
          <button
            onClick={() => setShowModal(true)}
            className="mt-2 text-sky-600 underline text-xs hover:text-sky-800 transition-colors duration-200"
          >
            See More
          </button>
        </div>
      )}

      {/* Modal for Journey */}
      <Modal
        isOpen={showModal}
        onRequestClose={() => setShowModal(false)}
        className="bg-white max-w-lg mx-auto mt-20 p-6 rounded-lg shadow-2xl border border-sky-200"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start z-50"
      >
        <h2 className="text-xl font-bold mb-4 text-sky-800 bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text">
          {props.title} User Flow
        </h2>
        <div className="max-h-64 overflow-y-auto pr-2">
          <div className="grid grid-cols-1 gap-4">
            {formatJourney(props.journey || props.steps).map((step) => (
              <div
                key={step.id}
                className="bg-gradient-to-br from-sky-50 to-blue-100 p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1 flex items-center"
              >
                <div className="text-sky-600 mr-3">{getEmoji(step.title)}</div>
                <div>
                  <h3 className="text-sky-800 font-semibold">{step.title}</h3>
                  <p className="text-blue-600 text-sm">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-end mt-6 gap-4">
          <button
            onClick={() => setShowModal(false)}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition-colors duration-200"
          >
            Close
          </button>
          <button
            onClick={openLinkNow}
            className="bg-gradient-to-r from-sky-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-sky-600 hover:to-blue-600 transition-colors duration-200"
            disabled={loading}
          >
            {loading ? 'Redirecting...' : 'Continue to Install'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default FeatureBox;




//14-07-2025 old code

// import React, { useState } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';

// function FeatureBox(props) {
//   const [loading, setLoading] = useState(false);
//   const { isAuthenticated, userData } = useAuth();
//   const navigate = useNavigate();

// const handleExternalLink = async () => {
//   if (!isAuthenticated) {
//     navigate(`/login?redirect_campaign_id=${props.id}`);
//     return;
//   }

//   setLoading(true);
//   try {
//     const res = await fetch('https://api.growwpaisa.com/click/generate', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         user_id: userData.user_id,
//         campaign_id: props.id,
//         base_url: props.link,
//       }),
//     });

//     const data = await res.json();
//     if (!res.ok || !data.campaignUrl) throw new Error('URL error');
//     window.open(data.campaignUrl, '_blank');
//   } catch (err) {
//     alert('Could not generate campaign link. Try again later.');
//   } finally {
//     setLoading(false);
//   }
// };



//   // const handleExternalLink = async () => {
//   //   if (!isAuthenticated) {
//   //    navigate(`/login?redirect_campaign_id=${props.id}`);

//   //     // navigate(`/login?redirect=${encodeURIComponent(props.link)}`);
//   //     return;
//   //   }

//   //   setLoading(true);
//   //   try {
//   //     const res = await fetch('https://api.growwpaisa.com/click/generate', {
//   //       method: 'POST',
//   //       headers: { 'Content-Type': 'application/json' },
//   //       body: JSON.stringify({
//   //         user_id: userData.user_id,
//   //         campaign_id: props.id,
//   //         base_url: props.link,
//   //       }),
//   //     });

//   //     if (!res.ok) throw new Error('Failed to generate campaign URL');
//   //     const data = await res.json();

//   //     if (data.campaignUrl) {
//   //       // Open the final link in a new tab
//   //       window.open(data.campaignUrl, '_blank');
//   //     } else {
//   //       throw new Error('Missing campaignUrl in response');
//   //     }
//   //   } catch (err) {
//   //     console.error('Click ID generation error:', err.message);
//   //     alert('Could not generate campaign link. Try again later.');
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };



//   const handleShare = async (e) => {
//     e.stopPropagation();
//     if (!isAuthenticated) {
//       navigate('/login');
//       return;
//     }

//     try {
//       await navigator.clipboard.writeText(props.link);
//       alert('Link copied to clipboard!');
//       if (navigator.share) {
//         await navigator.share({
//           title: props.title,
//           text: props.text,
//           url: props.link,
//         });
//       }
//     } catch (err) {
//       alert('Failed to copy the link.');
//     }
//   };

//   return (
//     <div className="flex flex-wrap justify-center max-w-full mb-8 font-nunito">
//       <div className="bg-white border-2 border-gray rounded-lg overflow-hidden transition-shadow duration-300 hover:shadow-lg m-4 transform animate-pop">
//         <div className="flex flex-col items-center">
//           <div className="relative w-full h-48 flex items-center justify-center">
//             <img
//               src={props.image}
//               alt={props.title}
//               className="object-contain w-3/4 h-full p-2"
//             />
//           </div>
//           <div className="p-4 text-center">
//             <h2 className="text-3xl font-extrabold text-black">{props.title}</h2>
//             <p className="text-lg text-gray-700">{props.text}</p>
//             <div className="flex justify-center gap-4 mt-4">
//               <button
//                 onClick={handleExternalLink}
//                 disabled={loading}
//                 className="bg-blue-500 text-white font-semibold py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
//               >
//                 {loading ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" />
//                       <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
//                     </svg>
//                     Preparing...
//                   </>
//                 ) : (
//                   'Install'
//                 )}
//               </button>

//               <button
//                 onClick={handleShare}
//                 className="flex items-center gap-2 bg-green-500 text-white font-semibold py-2 px-4 rounded hover:bg-green-600"
//               >
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" width="20" height="20">
//                   <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15s-.767.966-.94 1.164c-.173.198-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.5-.67-.51l-.57-.01c-.198 0-.52.075-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347z" />
//                 </svg>
//                 Share
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <style>
//         {`
//           @keyframes pop {
//             0%, 100% {
//               transform: scale(1);
//             }
//             50% {
//               transform: scale(1.05);
//             }
//           }

//           .animate-pop {
//             animation: pop 1s infinite;
//           }
//         `}
//       </style>
//     </div>
//   );
// }

// export default FeatureBox;






















// import React, { useState } from 'react';

// function FeatureBox(props) {
//   const [animate] = useState(true); // Set to true for infinite animation

//   const handleExternalLink = () => {
//     if (props.onClick) {
//       props.onClick();
//     }
//     window.open(props.link, '_blank');
//   };

//   return (
//     <div className="flex flex-wrap justify-center max-w-full mb-8 font-nunito">
//       <div
//         className={`bg-white border-2 border-gray rounded-lg overflow-hidden transition-shadow duration-300 hover:shadow-lg m-4 transform ${animate ? 'animate-pop' : ''}`}
//         onClick={handleExternalLink}
//         style={{ cursor: 'pointer' }}
//       >
//         <div className="flex flex-col items-center">
//           <div className="relative w-full h-48 flex items-center justify-center">
//             <img
//               src={props.image}
//               alt={props.title} // Use title as alt for meaningful description
//               className="object-contain w-3/4 h-full p-2"
//             />
//           </div>
//           <div className="p-4 text-center">
//             <h2 className="text-3xl font-extrabold text-black">{props.title}</h2>
//             <p className="text-lg text-gray-700">{props.text}</p>
//             <button
//               onClick={handleExternalLink}
//               className="mt-4 bg-blue-500 text-white font-semibold py-2 px-4 rounded hover:bg-blue-600"
//             >
//               Install
//             </button>
//           </div>
//         </div>
//       </div>

//       <style>
//         {`
//           @keyframes pop {
//             0%, 100% {
//               transform: scale(1);
//             }
//             50% {
//               transform: scale(1.1);
//             }
//           }

//           .animate-pop {
//             animation: pop 1s infinite;
//           }
//         `}
//       </style>
//     </div>
//   );
// }

// export default FeatureBox;



//26_06_2025
//live code


// import React, { useState } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';

// function FeatureBox(props) {
//   const [loading, setLoading] = useState(false);
//   const { isAuthenticated, userData } = useAuth();
//   const navigate = useNavigate();

//   const handleExternalLink = async () => {
//     if (!isAuthenticated) {
//       navigate(`/login?redirect=${encodeURIComponent(props.link)}`);
//       return;
//     }

//     setLoading(true);
//     try {
//       const res = await fetch('https://api.growwpaisa.com/click/generate', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           user_id: userData.user_id,
//           campaign_id: props.id,
//           base_url: props.link,
//         }),
//       });

//       if (!res.ok) throw new Error('Failed to generate campaign URL');
//       const data = await res.json();

//       if (data.campaignUrl) {
//         // Open the final link in a new tab
//         window.open(data.campaignUrl, '_blank');
//       } else {
//         throw new Error('Missing campaignUrl in response');
//       }
//     } catch (err) {
//       console.error('Click ID generation error:', err.message);
//       alert('Could not generate campaign link. Try again later.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleShare = async (e) => {
//     e.stopPropagation();
//     if (!isAuthenticated) {
//       navigate('/login');
//       return;
//     }

//     try {
//       await navigator.clipboard.writeText(props.link);
//       alert('Link copied to clipboard!');
//       if (navigator.share) {
//         await navigator.share({
//           title: props.title,
//           text: props.text,
//           url: props.link,
//         });
//       }
//     } catch (err) {
//       alert('Failed to copy the link.');
//     }
//   };

//   return (
//     <div className="flex flex-wrap justify-center max-w-full mb-8 font-nunito">
//       <div className="bg-white border-2 border-gray rounded-lg overflow-hidden transition-shadow duration-300 hover:shadow-lg m-4 transform animate-pop">
//         <div className="flex flex-col items-center">
//           <div className="relative w-full h-48 flex items-center justify-center">
//             <img
//               src={props.image}
//               alt={props.title}
//               className="object-contain w-3/4 h-full p-2"
//             />
//           </div>
//           <div className="p-4 text-center">
//             <h2 className="text-3xl font-extrabold text-black">{props.title}</h2>
//             <p className="text-lg text-gray-700">{props.text}</p>
//             <div className="flex justify-center gap-4 mt-4">
//               <button
//                 onClick={handleExternalLink}
//                 disabled={loading}
//                 className="bg-blue-500 text-white font-semibold py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
//               >
//                 {loading ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" fill="none" />
//                       <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
//                     </svg>
//                     Preparing...
//                   </>
//                 ) : (
//                   'Install'
//                 )}
//               </button>

//               <button
//                 onClick={handleShare}
//                 className="flex items-center gap-2 bg-green-500 text-white font-semibold py-2 px-4 rounded hover:bg-green-600"
//               >
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" width="20" height="20">
//                   <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15s-.767.966-.94 1.164c-.173.198-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.5-.67-.51l-.57-.01c-.198 0-.52.075-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347z" />
//                 </svg>
//                 Share
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <style>
//         {`
//           @keyframes pop {
//             0%, 100% {
//               transform: scale(1);
//             }
//             50% {
//               transform: scale(1.05);
//             }
//           }

//           .animate-pop {
//             animation: pop 1s infinite;
//           }
//         `}
//       </style>
//     </div>
//   );
// }

// export default FeatureBox;




// import React, { useState } from 'react';

// function FeatureBox(props) {
//   const [animate] = useState(true); // Set to true for infinite animation

//   const handleExternalLink = () => {
//     if (props.onClick) {
//       props.onClick();
//     }
//     window.open(props.link, '_blank');
//   };

//   return (
//     <div className="flex flex-wrap justify-center max-w-full mb-8 font-nunito">
//       <div
//         className={`bg-white border-2 border-gray rounded-lg overflow-hidden transition-shadow duration-300 hover:shadow-lg m-4 transform ${animate ? 'animate-pop' : ''}`}
//         onClick={handleExternalLink}
//         style={{ cursor: 'pointer' }}
//       >
//         <div className="flex flex-col items-center">
//           <div className="relative w-full h-48 flex items-center justify-center">
//             <img
//               src={props.image}
//               alt={props.title} // Use title as alt for meaningful description
//               className="object-contain w-3/4 h-full p-2"
//             />
//           </div>
//           <div className="p-4 text-center">
//             <h2 className="text-3xl font-extrabold text-black">{props.title}</h2>
//             <p className="text-lg text-gray-700">{props.text}</p>
//             <button
//               onClick={handleExternalLink}
//               className="mt-4 bg-blue-500 text-white font-semibold py-2 px-4 rounded hover:bg-blue-600"
//             >
//               Install
//             </button>
//           </div>
//         </div>
//       </div>

//       <style>
//         {`
//           @keyframes pop {
//             0%, 100% {
//               transform: scale(1);
//             }
//             50% {
//               transform: scale(1.1);
//             }
//           }

//           .animate-pop {
//             animation: pop 1s infinite;
//           }
//         `}
//       </style>
//     </div>
//   );
// }

// export default FeatureBox;