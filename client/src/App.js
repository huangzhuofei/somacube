import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert, Button, Modal } from 'react-bootstrap';
import SolutionForm from './components/SolutionForm';
import SolutionsList from './components/SolutionsList';
import axios from 'axios';

function App() {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showRules, setShowRules] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // 获取所有解法
  const fetchSolutions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/solutions');
      setSolutions(response.data);
      setError(null);
    } catch (err) {
      console.error('获取解法失败:', err);
      setError('获取解法数据失败，请刷新页面重试');
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取解法
  useEffect(() => {
    fetchSolutions();
  }, []);

  // 添加新解法
  const handleAddSolution = async (formData) => {
    try {
      await axios.post('/api/solutions', formData);
      setSuccessMessage('解法添加成功！');
      setShowForm(false);
      
      // 清除成功消息
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      
      // 刷新解法列表
      fetchSolutions();
      return true;
    } catch (err) {
      if (err.response && err.response.status === 409) {
        const duplicateData = err.response.data;
        // 关闭添加表单模态框，确保错误提示可见
        setShowForm(false);
        setError(`该解法已存在（解法 #${duplicateData.duplicateSolutionNumber}），不能重复添加`);
      } else {
        setError('添加解法失败，请稍后重试');
        console.error('添加解法失败:', err);
      }
      
      // 清除错误消息
      setTimeout(() => {
        setError('');
      }, 5000);
      
      return false;
    }
  };

  // 处理解法删除
  const handleDelete = (id) => {
    setSolutions(solutions.filter(solution => solution.id !== id));
    setSuccessMessage('解法删除成功！');
    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);
  };

  return (
    <div className="app">
      <header className="app-header text-center">
        <Container>
          <h1>索马立方体解法记录</h1>
          <div className="action-buttons">
            <Button variant="primary" onClick={() => setShowRules(true)} className="me-2">
              查看规则
            </Button>
            <Button variant="success" onClick={() => setShowForm(true)}>
              添加解法
            </Button>
          </div>
        </Container>
      </header>

      <Container>
        {successMessage && (
          <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}
        
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Row className="solutions-section">
          <Col lg={12}>
            <SolutionsList 
              solutions={solutions} 
              loading={loading} 
              onDelete={handleDelete}
            />
          </Col>
        </Row>
      </Container>

      {/* 规则说明模态框 */}
      <Modal show={showRules} onHide={() => setShowRules(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>坐标系与摆放规则说明</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="coordinate-system">
            <h4>坐标系定义</h4>
            <ul>
              <li>原点（0,0,0）位于左前下的点</li>
              <li>X轴向上</li>
              <li>Y轴向右</li>
              <li>Z轴向前</li>
            </ul>
          </div>
          <div className="point-classification">
            <h4>点的分类</h4>
            <ul>
              <li>A类点：8个角点</li>
              <li>B类点：12个边点</li>
              <li>C类点：6个面心点</li>
              <li>D类点：1个中心点</li>
            </ul>
          </div>
          <div className="placement-rules">
            <h4>L型组件的摆放规则</h4>
            <ul>
              <li>规则1：如果L型组件的拐点在A类点，将其置于原点（0,0,0），且整体位于XY平面</li>
              <li>规则2：如果L型组件的拐点位于B类点，将拐点放在（1,0,0），短边放在（2,0,0）</li>
              <li>规则3：如果L型组件的拐点位于C类点，将拐点放在（1,1,0），短边放在（2,1,0）</li>
            </ul>
          </div>
        </Modal.Body>
      </Modal>

      {/* 添加解法模态框 */}
      <Modal show={showForm} onHide={() => setShowForm(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>添加新解法</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <SolutionForm onSubmit={handleAddSolution} />
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default App; 