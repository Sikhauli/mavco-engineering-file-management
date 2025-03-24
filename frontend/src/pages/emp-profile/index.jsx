import { useState } from 'react';
import PersonalComponent from "./personal"
import JobComponent from "./job"
import SalaryComponent from "./salary"
import PayComponent from "./pay"
import DocComponent from "./documents"
import { useSelector } from "react-redux";

const index = () => {

  const [selectedComponent, setSelectedComponent] = useState("Personal");
  const currentUser = useSelector((state) => state.user.value);

  const initialPages = {
    Personal: "Personal Information",
    Job: "Job Information",
    Salary: "Salary Information",
    Doc: "Documents"
  };

  const [pagesArray, setPagesArray] = useState(
    Object.keys(initialPages).map((key, index) => ({
      name: initialPages[key],
      isActive: key === "Personal" 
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
      case "Personal":
        return <PersonalComponent />;
      case "Job":
        return <JobComponent />;
      case "Salary":
        return <SalaryComponent />;
      case "Doc":
        return <DocComponent />;
      default:
        return null;
    }
  };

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
