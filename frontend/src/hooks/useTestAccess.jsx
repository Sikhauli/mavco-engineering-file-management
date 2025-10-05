import { useSnackbar } from "notistack";
import { useNavigate } from "react-router-dom";

export const useTestAccess = () => {
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const handleTestAccess = (test) => {
    const now = new Date();
    const datePart = new Date(test.date).toISOString().split('T')[0];
    const startDateTime = new Date(`${datePart}T${test.time}:00`);
    const endDateTime = new Date(startDateTime.getTime() + test.duration * 60000);
    if (now >= startDateTime && now < endDateTime) {
      navigate(`/students/test/${test._id}`);
    } else if (now >= endDateTime) {
      enqueueSnackbar("Access denied: The test has ended.", { variant: "error" });
    } else {
      enqueueSnackbar("The test has not started yet.", { variant: "warning" });
    }
  };

  return { handleTestAccess };
};
