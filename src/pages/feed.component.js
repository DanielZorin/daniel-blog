import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container.js";
import { firebaseFetchPostFeed } from "../redux/firebase.js";
import useLanguage from "../redux/use-language.js";
import Pagination from "../components/pagination.js";
import { withBotSafeImages } from "../bot.js";

const FeedPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(1);
  const { language } = useLanguage();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["feed", language, currentPage],
    queryFn: () => firebaseFetchPostFeed(language, currentPage),
    staleTime: Infinity,
  });

  useEffect(() => {
    if (data) {
      setTotalPages(data.totalPages);
      setTotalPosts(data.totalPosts);
    }
  }, [data]);

  if (isLoading || isFetching) return <LoadingContainer />;

  return (
    <div className="feed-page">
      {data.posts.map((post, j) => (
        <div key={j} className="card feed-card">
          <div className="feed-card-title">
            <Link className="tripLink" to={`/${language}/post/${post.id}`}>{post.title}</Link>
          </div>
          <div className="feed-card-date">{post.date}</div>
          <div className="feed-card-preview" dangerouslySetInnerHTML={{ __html: withBotSafeImages(post.preview.replace(/\n/g, "<br/>")) }}></div>
          <Link className="feed-card-more" to={`/${language}/post/${post.id}`}>
            {language === "en" ? "Read more" : "Читать дальше"}
          </Link>
        </div>
      ))}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalPosts}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default FeedPage;
