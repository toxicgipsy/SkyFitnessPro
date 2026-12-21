import { useEffect } from 'react';
import {
  Link,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router';
import HomePage from '@/pages/HomePage/HomePage';
import CoursePage from '@/pages/CoursePage/CoursePage';
import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { courseDetails } from '@/data/courseDetails';

function CourseRoute() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const course = courseDetails.find((item) => item.id === courseId);
  if (!course) return <NotFound />;

  const user =
    searchParams.get('preview') === 'member'
      ? { name: 'Сергей', email: 'sergey.petrov96@mail.ru' }
      : undefined;
  return <CoursePage course={course} user={user} />;
}

function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <Container>
          <h1>Страница не найдена</h1>
          <Link to="/">Вернуться на главную</Link>
        </Container>
      </main>
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/courses/:courseId" element={<CourseRoute />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
