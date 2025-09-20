#!/usr/bin/env python3
"""
Dependency Injection Conflict Analyzer
Investigates import graphs and dependency wiring issues
"""

import ast
import os
import sys
from typing import Dict, List, Set, Tuple
from collections import defaultdict, deque
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DependencyAnalyzer:
    """Analyzes Python module dependencies and FastAPI DI conflicts"""
    
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.import_graph = defaultdict(set)
        self.reverse_graph = defaultdict(set)
        self.circular_imports = []
        self.fastapi_dependencies = defaultdict(list)
        
    def analyze_file(self, filepath: str) -> Dict[str, List[str]]:
        """Analyze a single Python file for imports and FastAPI dependencies"""
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            tree = ast.parse(content)
            imports = []
            fastapi_deps = []
            
            for node in ast.walk(tree):
                # Track imports
                if isinstance(node, ast.Import):
                    for alias in node.names:
                        imports.append(alias.name)
                elif isinstance(node, ast.ImportFrom):
                    if node.module:
                        imports.append(node.module)
                        for alias in node.names:
                            imports.append(f"{node.module}.{alias.name}")
                
                # Track FastAPI Depends usage
                elif isinstance(node, ast.Call):
                    if (isinstance(node.func, ast.Name) and 
                        node.func.id == 'Depends'):
                        if node.args:
                            arg = node.args[0]
                            if isinstance(arg, ast.Name):
                                fastapi_deps.append(arg.id)
                            elif isinstance(arg, ast.Attribute):
                                fastapi_deps.append(f"{arg.attr}")
            
            return {
                'imports': imports,
                'fastapi_deps': fastapi_deps
            }
            
        except Exception as e:
            logger.error(f"Error analyzing {filepath}: {str(e)}")
            return {'imports': [], 'fastapi_deps': []}
    
    def build_dependency_graph(self):
        """Build complete dependency graph for the project"""
        logger.info("Building dependency graph...")
        
        backend_dir = os.path.join(self.project_root, 'backend')
        
        for root, dirs, files in os.walk(backend_dir):
            for file in files:
                if file.endswith('.py') and not file.startswith('__'):
                    filepath = os.path.join(root, file)
                    module_name = os.path.splitext(file)[0]
                    
                    analysis = self.analyze_file(filepath)
                    
                    # Build import graph
                    for imp in analysis['imports']:
                        # Filter to local modules
                        if any(local_mod in imp for local_mod in 
                               ['auth', 'db', 'main', 'database_service', 'models']):
                            self.import_graph[module_name].add(imp.split('.')[0])
                            self.reverse_graph[imp.split('.')[0]].add(module_name)
                    
                    # Track FastAPI dependencies
                    self.fastapi_dependencies[module_name] = analysis['fastapi_deps']
    
    def detect_circular_imports(self) -> List[List[str]]:
        """Detect circular import chains using DFS"""
        logger.info("Detecting circular imports...")
        
        visited = set()
        rec_stack = set()
        cycles = []
        
        def dfs(node, path):
            if node in rec_stack:
                # Found cycle
                cycle_start = path.index(node)
                cycle = path[cycle_start:] + [node]
                cycles.append(cycle)
                return
            
            if node in visited:
                return
            
            visited.add(node)
            rec_stack.add(node)
            
            for neighbor in self.import_graph[node]:
                dfs(neighbor, path + [node])
            
            rec_stack.remove(node)
        
        for node in list(self.import_graph.keys()):
            if node not in visited:
                dfs(node, [])
        
        self.circular_imports = cycles
        return cycles
    
    def analyze_fastapi_dependency_conflicts(self) -> Dict[str, List[str]]:
        """Analyze potential FastAPI dependency injection conflicts"""
        logger.info("Analyzing FastAPI dependency conflicts...")
        
        conflicts = defaultdict(list)
        
        # Check for session management conflicts
        session_deps = []
        auth_deps = []
        
        for module, deps in self.fastapi_dependencies.items():
            for dep in deps:
                if 'session' in dep.lower() or 'get_session' in dep:
                    session_deps.append((module, dep))
                elif 'auth' in dep.lower() or 'current_user' in dep:
                    auth_deps.append((module, dep))
        
        # Detect potential conflicts
        if len(session_deps) > 1:
            conflicts['session_management'] = [
                f"Multiple session dependencies: {session_deps}"
            ]
        
        # Check for dependency chain depth
        for module in self.fastapi_dependencies:
            if len(self.fastapi_dependencies[module]) > 3:
                conflicts['deep_dependency_chain'].append(
                    f"{module}: {self.fastapi_dependencies[module]}"
                )
        
        return dict(conflicts)
    
    def generate_dependency_report(self) -> str:
        """Generate comprehensive dependency analysis report"""
        self.build_dependency_graph()
        circular_imports = self.detect_circular_imports()
        conflicts = self.analyze_fastapi_dependency_conflicts()
        
        report = []
        report.append("=" * 80)
        report.append("DEPENDENCY INJECTION CONFLICT ANALYSIS REPORT")
        report.append("=" * 80)
        
        # Import Graph Summary
        report.append(f"\n📊 IMPORT GRAPH SUMMARY")
        report.append(f"Total modules analyzed: {len(self.import_graph)}")
        report.append(f"Total import relationships: {sum(len(deps) for deps in self.import_graph.values())}")
        
        # Circular Imports
        report.append(f"\n🔄 CIRCULAR IMPORT ANALYSIS")
        if circular_imports:
            report.append(f"❌ Found {len(circular_imports)} circular import chains:")
            for i, cycle in enumerate(circular_imports, 1):
                report.append(f"   {i}. {' → '.join(cycle)}")
        else:
            report.append("✅ No circular imports detected")
        
        # FastAPI Dependency Conflicts
        report.append(f"\n⚡ FASTAPI DEPENDENCY CONFLICTS")
        if conflicts:
            for conflict_type, issues in conflicts.items():
                report.append(f"❌ {conflict_type.upper()}:")
                for issue in issues:
                    report.append(f"   - {issue}")
        else:
            report.append("✅ No obvious FastAPI dependency conflicts detected")
        
        # Module Dependency Details
        report.append(f"\n📋 MODULE DEPENDENCY DETAILS")
        for module, deps in self.import_graph.items():
            if deps:
                report.append(f"   {module} → {', '.join(sorted(deps))}")
        
        # FastAPI Dependencies
        report.append(f"\n🔗 FASTAPI DEPENDENCY USAGE")
        for module, deps in self.fastapi_dependencies.items():
            if deps:
                report.append(f"   {module}: {', '.join(deps)}")
        
        # Recommendations
        report.append(f"\n💡 RECOMMENDATIONS")
        report.append("1. Implement dependency injection container pattern")
        report.append("2. Use factory functions for complex dependencies")
        report.append("3. Separate auth logic into dedicated service layer")
        report.append("4. Implement proper session lifecycle management")
        report.append("5. Add dependency health checks and monitoring")
        
        return "\n".join(report)

def main():
    """Run dependency analysis"""
    project_root = "d:/GreenTrack-Hackathon-1"
    analyzer = DependencyAnalyzer(project_root)
    
    report = analyzer.generate_dependency_report()
    print(report)
    
    # Save report
    with open("dependency_analysis_report.txt", "w") as f:
        f.write(report)
    
    logger.info("Dependency analysis complete. Report saved to dependency_analysis_report.txt")

if __name__ == "__main__":
    main()
