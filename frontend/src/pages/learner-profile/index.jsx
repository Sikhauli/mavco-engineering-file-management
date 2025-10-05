import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';

import { API, LEARNER_ENDPOINTS } from '../../helpers/constants';
import { useDispatch, useSelector } from 'react-redux';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
import { useSnackbar } from 'notistack';

// Components
import LearnerInformationComponent from "./learnerInfo"
import AssessorModeratorInfo from "./AssessorModeratorInfo"
import CertificationInfo from "./CertificationInfo"
import DocComponent from "./documents"
import TradeTestInfo from "./TradeTestInfo"
import AgreementInfo from "./AgreementInfo"
import HorizontalTabs from '../../components/HorizontalTabs';

import {
  FiUser,
  FiBriefcase,
  FiAward,
  FiCheckCircle,
  FiFileText,
  FiFolder,
} from 'react-icons/fi';

const iconComponents = {
  'user': FiUser,
  'briefcase': FiBriefcase,
  'award': FiAward,
  'check-circle': FiCheckCircle,
  'file-text': FiFileText,
  'folder': FiFolder,
};

const index = () => {

  const [user, setUser] = useState([]);
  const [selectedComponent, setSelectedComponent] = useState("learners");

  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);

  const tabs = [
    { id: 'learners', name: 'Learner', icon: 'user' },
    { id: 'trade', name: 'Trade', icon: 'briefcase' },
    { id: 'certificate', name: 'Certification', icon: 'award' },
    { id: 'assessor', name: 'Assessor', icon: 'check-circle' },
    { id: 'agreement', name: 'Agreement', icon: 'file-text' },
    { id: 'documents', name: 'Documents', icon: 'folder' },
  ];
  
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

  const renderComponent = () => {
    switch (selectedComponent) {
      case "learners":
        return <LearnerInformationComponent learnerData={user}/>;
      
      case "certificate":
        return <CertificationInfo learnerData={user}/>;
     
      case "assessor":
      return <AssessorModeratorInfo learnerData={user}/>;
      
      case "trade":
      return <TradeTestInfo learnerData={user}/>;
      
      case "agreement":
        return <AgreementInfo learnerData={user}/>;
      
      case "documents":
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
          <HorizontalTabs 
            tabs={tabs} 
            activeTab={selectedComponent} 
            onTabChange={setSelectedComponent} 
            iconComponents={iconComponents}
          />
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
