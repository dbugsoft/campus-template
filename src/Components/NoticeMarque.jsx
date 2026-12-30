import { useState, useEffect, useRef } from 'react';
import { TbSpeakerphone } from "react-icons/tb";
import { getAllpublication } from '../Screens/cmsScreen/cms-components/cms-publication/publicationApi';
import { Link } from 'react-router-dom';
import NepaliDate from 'nepali-datetime';
import { extractDate } from './utilityFunctions';

function NoticeMarque() {
  const [notices, setNotices] = useState([]);
  const trackRef = useRef(null);
  const [duration, setDuration] = useState(30);

  // Constant speed (px/sec) regardless of how many notices: longer list -> longer duration.
  useEffect(() => {
    if (!trackRef.current || notices.length === 0) return;
    const oneCopyWidth = trackRef.current.scrollWidth / 2; // track holds two copies
    setDuration(Math.max(oneCopyWidth / 80, 10));
  }, [notices]);

  const nepaliDate = new NepaliDate();
  const nepaliDateToday = nepaliDate.format("YYYY-MM-DD");

  const isExpired = (expiredAt) => {
    if (!expiredAt) return false;
    return expiredAt < nepaliDateToday;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllpublication();

        const routeFor = (item) => ({
          'Report': '/report',
          'Publication': '/publication',
          'Downloads': '/downloads',
          'News and Events': '/news',
          'Curriculum': `/curriculum/${item.id}`,
        }[item.categoryName] || `/notices/${item.id}`);

        const activeNotices = data
          .filter(item => item.isScrollable === true && item.displayStatus === true)
          .map(item => ({
            ...item,
            expiredAt: extractDate(item.expiredAt),
            route: routeFor(item),
          }))
          .filter(item => !isExpired(item.expiredAt))
          .sort((a, b) => b.id - a.id);

        setNotices(activeNotices);
      } catch (error) {
        console.error('Error fetching notices:', error);
      }
    };
    fetchData();
  }, [nepaliDateToday]);

  return (
    <div>
      <div className='border border-1 border-[#f36710] rounded-sm flex'>
        <div className='py-[2px] flex bg-[#f36710] pr-2'>
          <p className='border-1 pl-1 text-sm text-white tracking-tight'>
            Highlights
          </p>
          <TbSpeakerphone style={{ marginTop: '2px', marginLeft: '3px', color: 'white' }} />
        </div>

        <div className="relative flex-1 overflow-hidden group">
          {notices.length > 0 ? (
            <div
              ref={trackRef}
              className="flex w-max animate-marqueeLoop whitespace-nowrap group-hover:cursor-pointer group-hover:[animation-play-state:paused]"
              style={{ animationDuration: `${duration}s` }}
            >
              {[...notices, ...notices].map((item, index) => (
                <Link to={item.route} key={index}>
                  <span className="mx-4 text-sm text-[#f36710] hover:text-[#1169bf]">
                    {item.title}  <span className='text-[#a52a2a]'> | </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <span className="mx-4 text-sm text-gray-500">No active notices available</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default NoticeMarque;
