import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IDENTITY_QUESTIONS, SELF_CHECK_CONSTANTS } from '@iitp-dabt-platform/common';
import { Layout } from '../../components/layout/Layout';
import { ROUTE_PATHS } from '../../routes';
import { getSelfCheckMinutes } from '../../utils/selfCheck';
import { selfCheckStorage } from '../../utils/selfCheckStorage';
import { publicAsset } from '../../utils/publicAsset';

/** 이 탭에 남은 답이 있으면 이어 갈 곳을 알려 준다 */
function getResumePoint(): { to: string; message: string; action: string } | null {
  if (selfCheckStorage.readResponses()) {
    return { to: ROUTE_PATHS.SELF_CHECK_RESULT, message: '이 탭에서 마친 진단 결과가 있습니다.', action: '결과 보기' };
  }
  if (selfCheckStorage.readIdentity()) {
    return { to: ROUTE_PATHS.SELF_CHECK_QUESTIONS, message: '진행하던 진단이 있습니다.', action: '이어서 하기' };
  }
  if (Object.keys(selfCheckStorage.readIdentityProgress().responses).length > 0) {
    return { to: ROUTE_PATHS.SELF_CHECK_IDENTITY, message: '진행하던 진단이 있습니다.', action: '이어서 하기' };
  }
  return null;
}

export function SelfCheckStart() {
  const navigate = useNavigate();
  const [resume] = useState(getResumePoint);

  const startOver = () => {
    selfCheckStorage.clear();
    navigate(ROUTE_PATHS.SELF_CHECK_IDENTITY);
  };

  return (
    <Layout pageTitle="자립 진단">
      <div className="wrap start">
        <div className="start-text">
          <h1 className="title">자립 수준 자가진단</h1>
          <ul className="start-list">
            <li>본인 확인 {IDENTITY_QUESTIONS.length}문항과 진단 {SELF_CHECK_CONSTANTS.TOTAL_QUESTIONS.SELF_CHECK}문항에 답합니다.</li>
            <li>약 {getSelfCheckMinutes()}분 걸립니다.</li>
            <li>이전 문항으로 돌아가 답을 바꿀 수 있습니다.</li>
          </ul>
          <p className="note">답변은 서버에 저장하지 않고 이 브라우저 탭에만 잠시 둡니다. 탭을 닫으면 지워집니다.</p>
          {resume && <p className="resume">{resume.message}</p>}
          <div className="start-act">
            {resume && <Link className="btn btn--main" to={resume.to}>{resume.action}</Link>}
            <button type="button" className={resume ? 'btn' : 'btn btn--main'} onClick={startOver}>
              {resume ? '처음부터 하기' : '진단 시작'}
            </button>
          </div>
        </div>
        <img className="start-art" src={publicAsset('/walk-b.png')} alt="" width={904} height={574} />
      </div>
      <div className="floor" />
    </Layout>
  );
}
