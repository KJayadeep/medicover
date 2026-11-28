import { useEffect } from "react";
import Home from "./pages/Home";
import { useDispatch } from "react-redux";
import getCurrentUser from "./features/getCurrentUser.js";
import { setUserdata } from "./redux/userSlice.js";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const getUser = async () => {
      const data = await getCurrentUser();
      if (data) {
        dispatch(setUserdata(data));
      }
    };
    getUser();
  }, [dispatch]);

  return <Home />;
};

export default App;
