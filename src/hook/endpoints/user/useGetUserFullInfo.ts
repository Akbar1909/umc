import request from "@/services/request";
import { useQuery } from "@tanstack/react-query";

const useGetUserFullInfo = () => {
  const url = "/user/full-info";

  const state = useQuery({
    queryKey: [url],
    queryFn: () => request.get(url),
    select: (res) => res?.data?.data || {},
  });

  const { employer, user, blogger } = state.data || {};

  const withEmployer = user?.roles?.some((role) => role?.code === "EMPLOYEE");
  const withFreelancer = user?.roles?.some(
    (role) => role?.code === "FREELANCER"
  );
  const withBlogger = user?.roles?.some((role) => role?.code === "BLOGGER");

  return {
    ...state,
    withEmployer,
    withBlogger,
    withFreelancer,
    user,
    employer,
    blogger,
  };
};

export default useGetUserFullInfo;
