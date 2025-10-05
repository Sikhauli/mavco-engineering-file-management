

  const TestActions = ({ test }) => {
    const [isOpen, setIsOpen] = useState(false);
  
    return (
      <div className="relative">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className="text-gray-400 hover:text-gray-600 p-1"
        >
          <BsThreeDotsVertical />
        </button>
        
        {isOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
            <div className="py-1">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit(test);
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              >
                <BsPencil className="mr-2" /> Edit
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  confirmAlert({
                    title: 'Confirm Delete',
                    message: 'Are you sure you want to delete this test?',
                    buttons: [
                      {
                        label: 'Delete',
                        onClick: () => {
                          API.delete(`${EXAM_ENDPOINTS.delete}${test._id}`)
                            .then(() => {
                              enqueueSnackbar('Test deleted successfully', { variant: "success" });
                              fetchTest();
                            })
                            .catch(error => {
                              enqueueSnackbar('Failed to delete test', { variant: "error" });
                            });
                        }
                      },
                      {
                        label: 'Cancel',
                        onClick: () => {}
                      }
                    ]
                  });
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
              >
                <BsTrash className="mr-2" /> Delete
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };