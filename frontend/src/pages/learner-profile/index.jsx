import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';

import { API, LEARNER_ENDPOINTS } from '../../helpers/constants';
import { useDispatch, useSelector } from 'react-redux';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
import { useSnackbar } from 'notistack';

import PersonalComponent from "./personal"

import JobComponent from "./job"
import AssessorModeratorInfo from "./salary"
import CertificationInfo from "./pay"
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
          <div className="flex gap-2 ">
          {pagesArray.map((page, index) => (
              <div key={index} className=''>
                <button
                  onClick={() => handleClick(index, Object.keys(initialPages)[index])}
                  className={`${page.isActive ? 'bg-green-500' : 'border border-green-500 text-black'} p-2 transition-all duration-300 hover:scale-102 focus:outline-none`}
                >
                  <p className='text-[10px]'>{page.name}</p>
                </button>
              </div>
            ))}
          </div>
          <div>
            {renderComponent()}
          </div>
        </div>
       

      </section>
    </>
  )
}

export default index
