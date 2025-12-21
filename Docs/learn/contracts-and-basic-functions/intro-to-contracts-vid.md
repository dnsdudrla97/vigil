# Introduction to Contracts

> Learn about the core structure of EVM programs.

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

<Video videoId="805035762" title="Introduction to Contracts" />


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
