
//24-05-2025 code 


import React, { useState, useEffect } from 'react';
import { Spin, Alert, Skeleton } from 'antd';
import FeatureBox from './FeatureBox';
import { useAuth } from '../contexts/AuthContext.jsx';
import CampaignSteps from './CampaignSteps.jsx';
import { useParams, useNavigate } from 'react-router-dom';

// ✅ Define top-level categories and their subcategories with icons
const CATEGORY_MAP = {
  All: { sub: [], icon: '🌐' },
  Demat: { sub: ['Demat'], icon: '💼' },
  Investment: { sub: ['Investment', 'F.D', 'Wallet'], icon: '📈' },
  Loan: { sub: ['Personal Loan', 'Home Loan', 'Other Loan'], icon: '🏦' },
  'Credit Card': { sub: ['Credit Card'], icon: '💳' },
   Account: { sub: ['Account'], icon: '🧾' }, // ✅ NEW
  Other: { sub: ['Other'], icon: '❓' },
};
  // ... (keep existing imports and CATEGORY_MAP unchanged)

  function FeatureDetailsLoan() {
    const { userData } = useAuth();
    const { categorySlug } = useParams();
    const navigate = useNavigate();
    const [hoveredCategory, setHoveredCategory] = useState(null);
    const [isSubmenuOpen, setIsSubmenuOpen] = useState(null); // New state for submenu control
    const [wallet, setWallet] = useState(null);
    const [campaigns, setCampaigns] = useState([]);
    const [filteredCampaigns, setFilteredCampaigns] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
      if (userData) {
        fetchWallet(userData.user_id);
      }
      fetchCampaigns();
    }, [userData]);

    useEffect(() => {
      if (categorySlug && CATEGORY_MAP[categorySlug]) {
        setSelectedCategory(categorySlug);
        filterCampaignsByCategory(categorySlug);
      } else {
        setSelectedCategory('All');
        setFilteredCampaigns(campaigns);
      }
    }, [categorySlug, campaigns]);

    const fetchWallet = async (user_id) => {
      try {
        setLoading(true);
        const response = await fetch(`https://api.growwpaisa.com/api/wallet/${user_id}`);
        if (!response.ok) throw new Error('Failed to fetch wallet data');
        const data = await response.json();
        setWallet(data.wallet);
      } catch (error) {
        console.error('Error fetching wallet:', error.message);
        setError('Failed to load wallet data. Please try again later.');
        setWallet(null);
      } finally {
        setLoading(false);
      }
    };

    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://api.growwpaisa.com/campaign/fetch');
        if (!response.ok) throw new Error('Failed to fetch campaigns');
        const data = await response.json();
        setCampaigns(data || []);
        setFilteredCampaigns(data || []);
      } catch (error) {
        console.error('Error fetching campaigns:', error.message);
        setError('Failed to load campaigns. Please try again later.');
        setCampaigns([]);
        setFilteredCampaigns([]);
      } finally {
        setLoading(false);
      }
    };

const filterCampaignsByCategory = (categoryKey) => {
  if (categoryKey === 'All') {
    setFilteredCampaigns(campaigns);
  } else {
    const matchCategories = CATEGORY_MAP[categoryKey]?.sub || [];
    const allCategories = matchCategories.length > 0 ? [categoryKey, ...matchCategories] : [categoryKey];
    const filtered = campaigns.filter((campaign) =>
      allCategories.includes(campaign.category)
    );
    setFilteredCampaigns(filtered);
  }
};

const handleFilterChange = (categoryKey) => {
  setSelectedCategory(categoryKey);
  setIsSubmenuOpen(null); // Close submenu after selection
  navigate(`/campaign/${categoryKey.toLowerCase().replace(/\s/g, '-')}`);
  filterCampaignsByCategory(categoryKey);
};
    
const toggleSubmenu = (category) => {
  setIsSubmenuOpen(isSubmenuOpen === category ? null : category); // Toggle submenu on arrow click
};


    const handleCampaignStepsClick = () => {
      setSelectedCategory('All');
      setFilteredCampaigns(campaigns);
    };

    return (
      <div id="features1" className="min-h-screen bg-gray-50 px-4 py-12 relative  ">
        {/* Enhanced Header */}
        <div className="text-center mb-20 mt-16 bg-gradient-to-r from-sky-100 to-blue-50 p-8 rounded-xl shadow-lg animate-fade-in relative overflow-hiddenz- ">
          <svg
            className="absolute -bottom-2 left-0 w-full h-10 text-sky-200 opacity-50"
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
          >
            <path d="M0,30 Q360,0 720,30 T1440,30 V60 H0 Z" fill="currentColor" />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4 relative z-10">
            Welcome, {userData ? userData.name : 'User'}
          </h2>
          <h2 className="text-5xl font-extrabold text-gray-800 bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text mb-6 relative z-10">
            Ready to inspire as a Finance Influencer?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6 relative z-10">
            Share your expertise, help others build wealth, and unlock exclusive campaign opportunities. Let's grow your impact—start now!"
          </p>
          {/* <button className="bg-gradient-to-r from-sky-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-sky-600 hover:to-blue-600 transition-all duration-300 relative z-10">
            Join Now
          </button> */}
        </div>

        {error && (
          <Alert
            message="Error"
            description={error}
            type="error"
            showIcon
            closable
            className="mb-6 max-w-2xl mx-auto"
            onClose={() => setError(null)}
          />
        )}

      
            {/* Category Dropdown */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex flex-wrap justify-center gap-2 relative z-20">
          {Object.keys(CATEGORY_MAP).map((category) => (
            <div
              key={category}
              className="relative"
              onMouseEnter={() => {
                if (CATEGORY_MAP[category].sub.length > 1) {
                  setHoveredCategory(category);
                }
              }}
              onMouseLeave={() => {
                if (CATEGORY_MAP[category].sub.length > 1) {
                  setTimeout(() => {
                    setHoveredCategory(null);
                  }, 500);
                }
              }}
            >
              <button
                onClick={() => {
                  if (CATEGORY_MAP[category].sub.length > 1) {
                    handleFilterChange(category); // Show all subcategories on click
                    setIsSubmenuOpen(category); // Open submenu on click
                  } else {
                    handleFilterChange(category);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-sky-500 to-blue-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                } transition-all duration-200`}
              >
                <span>{CATEGORY_MAP[category].icon}</span>
                <span className="font-medium">{category}</span>
                {CATEGORY_MAP[category].sub.length > 1 && (
                  <span
                    className="ml-1 cursor-pointer transition-transform duration-200"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSubmenu(category);
                    }}
                  >
                    {isSubmenuOpen === category ? '▲' : '▼'}
                  </span>
                )}
              </button>

              {(hoveredCategory === category || isSubmenuOpen === category) && CATEGORY_MAP[category].sub.length > 1 && (
                <div
                  className="absolute top-full left-0 mt-1 w-48 bg-white border border-sky-200 rounded-lg shadow-lg z-30"
                  onMouseEnter={() => {
                    if (CATEGORY_MAP[category].sub.length > 1) {
                      setHoveredCategory(category);
                    }
                  }}
                  onMouseLeave={() => {
                    setTimeout(() => {
                      setHoveredCategory(null);
                    }, 500);
                  }}
                >
                  {CATEGORY_MAP[category].sub.map((subCat) => (
                    <button
                      key={subCat}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFilterChange(subCat);
                        setHoveredCategory(null);
                        setIsSubmenuOpen(null);
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-sky-50 transition-colors duration-200"
                    >
                      {subCat}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>


        {/* Campaign Display */}
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array(6)
                .fill()
                .map((_, index) => (
                  <Skeleton key={index} active paragraph={{ rows: 2 }} className="h-72" />
                ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCampaigns.length > 0 ? (
                filteredCampaigns.map((campaign) => (
                  <FeatureBox key={campaign.id} {...campaign} />
                ))
              ) : (
                <p className="text-center text-gray-600 text-lg col-span-full">
                  No campaigns available for the selected category.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Wallet Info */}
        {wallet && !loading && (
          <div className="mt-12 max-w-2xl mx-auto">
            <div className="bg-white border-2 border-sky-200 rounded-lg p-6 shadow-lg">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Your Wallet Balance
              </h3>
              <p className="text-3xl font-extrabold text-sky-600 mb-4">
                {wallet.coins} Coins
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-sky-500 h-2.5 rounded-full"
                  style={{ width: `${Math.min((wallet.coins / 1000) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Max: 1000 Coins (Upgrade for more!)
              </p>
            </div>
          </div>
        )}

        <CampaignSteps onCampaignStepsClick={handleCampaignStepsClick} />
      </div>
    );
  }

  export default FeatureDetailsLoan;






















//old code 

// import React, { useState, useEffect } from 'react';
// import FeatureBox from './FeatureBox';
// import { useAuth } from '../contexts/AuthContext.jsx';
// import CampaignSteps from './CampaignSteps.jsx';

// function FeatureDetailsLoan() {
//   const { userData } = useAuth();
//   const [wallet, setWallet] = useState(null);
//   const [campaigns, setCampaigns] = useState([]);
//   const [filteredCampaigns, setFilteredCampaigns] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState('All');

//   const categories = {
//     Demat: [7, 9, 16, 10, 17, 18, 24],
//     'Credit Card': [23, 19],
//     Loan: [25, 27],
//     Wallet: [22, 26],
//   };

//   useEffect(() => {
//     if (userData) {
//       fetchWallet(userData.user_id);
//     }
//     fetchCampaigns();
//   }, [userData]);

//   const fetchWallet = async (user_id) => {
//     try {
//       const response = await fetch(`https://api.growwpaisa.com/api/wallet/${user_id}`);
//       if (!response.ok) throw new Error('Failed to fetch wallet data');
//       const data = await response.json();
//       setWallet(data.wallet);
//     } catch (error) {
//       console.error('Error fetching wallet:', error.message);
//       setWallet(null);
//     }
//   };

//   const fetchCampaigns = async () => {
//     try {
//       const response = await fetch('https://api.growwpaisa.com/campaign/fetch');
//       if (!response.ok) throw new Error('Failed to fetch campaigns');
//       const data = await response.json();
//       setCampaigns(data || []);
//       setFilteredCampaigns(data || []);
//     } catch (error) {
//       console.error('Error fetching campaigns:', error.message);
//       setCampaigns([]);
//       setFilteredCampaigns([]);
//     }
//   };

//   const handleFilterChange = (category) => {
//     setSelectedCategory(category);
//     if (category === 'All') {
//       setFilteredCampaigns(campaigns);
//     } else {
//       const filtered = campaigns.filter((campaign) =>
//         categories[category]?.includes(campaign.id)
//       );
//       setFilteredCampaigns(filtered);
//     }
//   };

//   const handleCampaignStepsClick = () => {
//     setSelectedCategory('All');
//     setFilteredCampaigns(campaigns); // Show all campaigns
//   };

//   return (
//     <div id="features1" className="mt-20 px-6">
//       <h2 className="text-3xl font-bold text-gray-800 mb-4">
//         Welcome, {userData ? userData.name : 'User'}
//       </h2>
//       <h2 className="text-center text-4xl font-extrabold text-gray-800 mb-12">
//         Our Best Categories
//       </h2>

//       <div className="flex flex-wrap justify-center gap-2 mb-8">
//         {['All', 'Demat', 'Credit Card', 'Loan', 'Wallet'].map((category) => (
//           <button
//             key={category}
//             className={`px-4 py-2 rounded-lg border-2 ${
//               selectedCategory === category ? 'bg-cyan-600 text-white' : 'bg-gray-200'
//             }`}
//             onClick={() => handleFilterChange(category)}
//           >
//             {category}
//           </button>
//         ))}
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//         {filteredCampaigns.length > 0 ? (
//           filteredCampaigns.map((campaign) => (
//             <FeatureBox key={campaign.id} {...campaign} />
//           ))
//         ) : (
//           <p className="text-center">No campaigns available for the selected category.</p>
//         )}
//       </div>

//       {wallet && (
//         <div className="mt-8">
//           <h3 className="text-2xl font-bold">
//             Your Wallet Balance: {wallet.coins} Coins
//           </h3>
//         </div>
//       )}

//       <CampaignSteps onCampaignStepsClick={handleCampaignStepsClick} />
//     </div>
//   );
// }

// export default FeatureDetailsLoan;
