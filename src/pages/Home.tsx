import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Cpu, Layers, Activity, Lock, ArrowRight, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Activity,
      title: 'CPU Scheduling',
      description: 'Visualize FCFS, SJF, Priority, and Round Robin algorithms with interactive Gantt charts',
      color: 'from-blue-500 to-cyan-500',
      path: '/simulator'
    },
    {
      icon: Layers,
      title: 'Threading Models',
      description: 'Explore One-to-One, Many-to-One, and Many-to-Many threading models with live visualization',
      color: 'from-purple-500 to-pink-500',
      path: '/simulator'
    },
    {
      icon: Lock,
      title: 'Synchronization',
      description: 'Understand semaphores, mutexes, and monitors through interactive simulations',
      color: 'from-orange-500 to-red-500',
      path: '/simulator'
    },
    {
      icon: Cpu,
      title: 'Thread States',
      description: 'Track thread lifecycle transitions from creation to termination',
      color: 'from-green-500 to-emerald-500',
      path: '/simulator'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20 animate-pulse" />
        
        <div className="relative container mx-auto px-6 py-20 lg:py-32">
          <div className="text-center space-y-8 animate-fade-in">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <Cpu className="text-primary animate-glow" size={80} />
                <Zap className="absolute -top-2 -right-2 text-accent animate-bounce" size={32} />
              </div>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold">
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                OS Simulator
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Master Operating System concepts through interactive visualizations
            </p>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore CPU scheduling algorithms, multithreading models, and synchronization mechanisms 
              with beautiful animations and real-time simulations
            </p>
            
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 animate-scale-in"
              onClick={() => navigate('/simulator')}
            >
              Launch Simulator
              <ArrowRight className="ml-2" size={20} />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="p-6 hover:scale-105 transition-transform cursor-pointer animate-scale-in group"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => navigate(feature.path)}
            >
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="text-white" size={32} />
              </div>
              
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Why Use OS Simulator?
          </h2>
          <p className="text-muted-foreground text-lg">
            Learn by doing with our comprehensive toolkit
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="p-8 text-center">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="text-primary" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Interactive Learning</h3>
            <p className="text-muted-foreground">
              Add processes, adjust parameters, and see results instantly with real-time visualizations
            </p>
          </Card>

          <Card className="p-8 text-center">
            <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="text-secondary" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Beautiful Animations</h3>
            <p className="text-muted-foreground">
              Watch Gantt charts build in real-time with smooth transitions and color-coded processes
            </p>
          </Card>

          <Card className="p-8 text-center">
            <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Cpu className="text-accent" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Comprehensive Coverage</h3>
            <p className="text-muted-foreground">
              All major OS concepts in one place - scheduling, threading, and synchronization
            </p>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20 text-center">
        <Card className="p-12 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to Master OS Concepts?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            Start exploring with pre-built examples or create your own scenarios
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-6"
            onClick={() => navigate('/simulator')}
          >
            Get Started Now
            <ArrowRight className="ml-2" size={20} />
          </Button>
        </Card>
      </section>
    </div>
  );
};

export default Home;
