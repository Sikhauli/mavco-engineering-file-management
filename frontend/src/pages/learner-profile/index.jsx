import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';

import { API, LEARNER_ENDPOINTS } from '../../helpers/constants';
import { useDispatch, useSelector } from 'react-redux';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
import { useSnackbar } from 'notistack';

import PersonalComponent from "./personal"

import JobComponent from "./learnerInfo"
import AssessorModeratorInfo from "./AssessorModeratorInfo"
import CertificationInfo from "./CertificationInfo"
import DocComponent from "./documents"
import TradeTestInfo from "./TradeTestInfo"
import AgreementInfo from "./AgreementInfo"



const index = () => {

  const [user, setUser] = useState([]);
  const { id } = useParams();

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const [selectedComponent, setSelectedComponent] = useState("Learner");
  const currentUser = useSelector((state) => state.user.value);

  const initialPages = {
    Learner: "Learners Information",
    Salary: "Trade Information",
    Certification: "Certification Information",
    Assessor: "Assessor Information",
    Agreement: "Agreement Info",
    Doc: "Documents",
  };

  const fetchLearnersData = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${LEARNER_ENDPOINTS.get}${id}`)
        .then((response) => {
          setUser(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const [pagesArray, setPagesArray] = useState(
    Object.keys(initialPages).map((key, index) => ({
      name: initialPages[key],
      isActive: key === "Learner" 
    }))
  );

  const handleClick = (index, pageName) => {
    setPagesArray((prevPages) =>
      prevPages.map((page, idx) => ({
        ...page,
        isActive: idx === index
      }))
    );
    setSelectedComponent(pageName);
  };

  const renderComponent = () => {
    switch (selectedComponent) {
      case "Learner":
        return <JobComponent learnerData={user}/>;
      
      case "Certification":
        return <CertificationInfo learnerData={user}/>;
     
      case "Assessor":
      return <AssessorModeratorInfo learnerData={user}/>;
      
      case "Salary":
      return <TradeTestInfo learnerData={user}/>;
      
      case "Agreement":
        return <AgreementInfo learnerData={user}/>;
      
      case "Doc":
        return <DocComponent learnerData={user}/>;
      default:
        return null;
    }
  };

 useEffect(() => {
    fetchLearnersData();
  }, [currentUser]);

  return (    
    <>
      <section className="bg-white p-4 antialiased dark:bg-transparent md:py-8">
        <div className="mx-auto max-w-screen-lg px-4 2xl:px-0">
          {/* Enhanced Pagination Controls */}
          <div className="flex flex-wrap gap-2 md:gap-3">
            {pagesArray.map((page, index) => (
              <button
                key={index}
                onClick={() => handleClick(index, Object.keys(initialPages)[index])}
                className={`
                  relative overflow-hidden rounded-lg px-4 py-2 text-xs font-medium
                  transition-all duration-300 hover:shadow-md
                  focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2
                  md:text-sm
                  ${page.isActive 
                    ? 'bg-gradient-to-r from-green-600 to-green-500 text-white shadow-md' 
                    : 'border border-green-200 bg-white text-gray-700 hover:bg-green-50'}
                `}
              >
                <p className='text-xs'>{page.name}</p>
                {page.isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full bg-green-700"></span>
                )}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="my-6 rounded-xl border border-gray-100 bg-gray-50/50 p-6 shadow-sm transition-all duration-300">
            {renderComponent()}
          </div>
        </div>
      </section>
    </>
  )
}

export default index
