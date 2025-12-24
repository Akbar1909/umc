"use client";
import { useState } from "react";
import PropTypes from "prop-types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setLogger } from "@tanstack/query-core";

if (process.env.NODE_ENV === "production") {
  // Silence react-query logs in production (optional)
  setLogger({
    log: () => {},
    warn: () => {},
    error: () => {},
  });
}

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // Tune defaults to your design system / UX expectations
        retry: 1,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5, // 5 minutes
        cacheTime: 1000 * 60 * 10, // 10 minutes
        useErrorBoundary: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });

const TanProvider = ({ children, dehydratedState }) => {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* {process.env.NODE_ENV !== 'production' && <ReactQueryDevtools initialIsOpen={false} position="bottom-right" />} */}
    </QueryClientProvider>
  );
};

TanProvider.propTypes = {
  children: PropTypes.node.isRequired,
  // optional state from getServerSideProps / getStaticProps hydration
  dehydratedState: PropTypes.any,
};

export default TanProvider;
