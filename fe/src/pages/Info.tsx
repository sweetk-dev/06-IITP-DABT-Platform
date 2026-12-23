import { Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { EXTERNAL_LINKS, ROUTE_PATHS } from '../routes';
import { publicAsset } from '../utils/publicAsset';

const AREAS = [
  { name: '신체적 자립', desc: '건강을 챙기고 스스로 기본적인 생활을 해 나가는 힘' },
  { name: '정서적 자립', desc: '자신을 믿고 감정을 다스리며 내 생활을 결정하는 힘' },
  { name: '경제적 자립', desc: '일과 소득, 저축으로 생계를 꾸려 가는 힘' },
  { name: '사회적 자립', desc: '이웃과 만나고 지역사회에서 역할을 맡는 힘' }
];

const USERS = [
  { name: '장애인과 가족', desc: '자립 수준을 스스로 확인하고 지원 정책과 가까운 기관을 찾습니다.' },
  { name: '복지관과 센터', desc: '현장의 요구를 확인하고 프로그램을 기획할 때 근거로 씁니다.' },
  { name: '공공기관', desc: '지역별 자립 현황을 정책 수립과 예산 집행의 근거로 씁니다.' },
  { name: '기업', desc: '장애인을 위한 제품과 서비스를 기획할 때 필요한 자료를 찾습니다.' },
  { name: '연구기관', desc: '장애인의 생활과 자립을 연구할 때 쓸 통계를 찾습니다.' }
];

export function Info() {
  return (
    <Layout pageTitle="사이트 소개">
      <div className="floor-wrap">
        <div className="wrap about-head">
          <div>
            <h1 className="title">자립에 필요한 정보를<br />찾는 곳</h1>
            <p className="lead">
              장애인 자립 지원 허브는 장애인과 가족, 지원 기관이 자립에 필요한 정보와 데이터를 찾는 사이트입니다.
              공공·민간·학계 기관에서 모은 자료를 한곳에 정리했습니다.
            </p>
          </div>
          <img src={publicAsset('/walk-b.png')} alt="" width={904} height={574} />
        </div>
        <div className="floor" />
      </div>

      <div className="wrap">
        <section className="home-section side" aria-labelledby="about-areas">
          <div className="side-head">
            <h2 id="about-areas" className="section-title">자립의 네 영역</h2>
          </div>
          <div>
            <ul className="rows about-rows">
              {AREAS.map((area) => <li key={area.name}><strong>{area.name}</strong><p>{area.desc}</p></li>)}
            </ul>
            <p className="note result-note">자립은 정해진 순서로 이루어지지 않습니다. 네 영역을 나누어 살펴봅니다.</p>
            <Link className="text-link" to={ROUTE_PATHS.SELF_CHECK_START}>내 자립 수준 진단하기</Link>
          </div>
        </section>

        <section className="home-section side" aria-labelledby="about-users">
          <div className="side-head"><h2 id="about-users" className="section-title">이렇게 씁니다</h2></div>
          <ul className="rows about-rows">
            {USERS.map((user) => <li key={user.name}><strong>{user.name}</strong><p>{user.desc}</p></li>)}
          </ul>
        </section>

        <section className="home-section side" aria-labelledby="about-source">
          <div className="side-head"><h2 id="about-source" className="section-title">데이터 출처와 이용</h2></div>
          <div className="prose">
            <p>데이터마다 제공 기관과 갱신일을 적습니다. 이용 범위는 데이터 상세에서 확인해 주세요.</p>
            {EXTERNAL_LINKS.openApiCenter && <p>직접 만든 서비스에 데이터를 연결하려면 개발자센터에서 인증키를 신청하세요.</p>}
            <div className="after">
              <Link className="btn btn--main" to={ROUTE_PATHS.DATA_LIST}>데이터 찾기</Link>
              {EXTERNAL_LINKS.openApiCenter && (
                <a className="btn" href={EXTERNAL_LINKS.openApiCenter} target="_blank" rel="noopener noreferrer">개발자센터 열기 (새 창)</a>
              )}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
