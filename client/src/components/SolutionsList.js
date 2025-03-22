import React from 'react';
import { Row, Col, Card, Spinner } from 'react-bootstrap';

const SolutionsList = ({ solutions, loading }) => {
  if (loading) {
    return (
      <div className="text-center p-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">加载中...</span>
        </Spinner>
        <p className="mt-2">正在加载解法数据...</p>
      </div>
    );
  }

  if (solutions.length === 0) {
    return (
      <div className="text-center p-5">
        <p>暂无解法记录。请添加第一个解法！</p>
      </div>
    );
  }

  return (
    <Row>
      {solutions.map((solution) => (
        <Col key={solution.id} md={6} lg={4} xl={3}>
          <Card className="solution-card">
            <Card.Body>
              <Card.Title className="mb-3">解法 #{solution.id}</Card.Title>
              
              <div className="mb-3">
                <p className="mb-1"><strong>L型组件：</strong> <span className="coordinates-display">{solution.l_position}</span></p>
                <p className="mb-1"><strong>T型组件：</strong> <span className="coordinates-display">{solution.t_position}</span></p>
                <p className="mb-1"><strong>三爪型组件：</strong> <span className="coordinates-display">{solution.threeclaw_position}</span></p>
                <p className="mb-1"><strong>三块型组件：</strong> <span className="coordinates-display">{solution.threeblock_position}</span></p>
              </div>
              
              {solution.front_image && (
                <div className="mb-2">
                  <p className="mb-1"><strong>正面图：</strong></p>
                  <img 
                    src={solution.front_image} 
                    alt="正面图" 
                    className="solution-image img-thumbnail" 
                  />
                </div>
              )}
              
              {solution.back_image && (
                <div>
                  <p className="mb-1"><strong>反面图：</strong></p>
                  <img 
                    src={solution.back_image} 
                    alt="反面图" 
                    className="solution-image img-thumbnail" 
                  />
                </div>
              )}
              
              <div className="text-muted mt-3 small">
                添加于：{new Date(solution.created_at).toLocaleString('zh-CN')}
              </div>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default SolutionsList; 