# Intro to Interfaces

> Use interfaces to tell your contract how another works.

export const Video = ({videoId, title}) => {
  const videoContainer = {
    position: 'relative',
    width: '100%',
    height: '0',
    paddingBottom: '56.25%',
    marginBottom: '15px'
  };
  const video = {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%'
  };
  return <div style={videoContainer}>
      <iframe style={video} src={`https://player.vimeo.com/video/${videoId}`} allow="accelerometer; autoplay; gyroscope; fullscreen; picture-in-picture" title={title} />
    </div>;
};

This tutorial has been moved as part of a reorganization! It assumes you are using Hardhat. Everything in this lesson will work with minor adjustments if you are working in Foundry or Remix.

<Video videoId="877151475" title="Intro to Interfaces" />


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
