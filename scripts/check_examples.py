"""Check bundled teaching samples only. Run in a disposable build environment."""
import json, inspect, subprocess, tempfile, pathlib, os
p = json.loads(subprocess.check_output(["node", "--import", "tsx", "--input-type=module", "-e", "import {programs} from './src/data/programs.ts'; console.log(JSON.stringify(programs))"]))
examples = json.loads(subprocess.check_output([
    "node", "--import", "tsx", "--input-type=module", "-e",
    """import {exercises} from './src/data/exercises.ts'
    import {exerciseCode} from './src/data/exerciseCode.ts'
    console.log(JSON.stringify(Object.fromEntries(exercises.map(d=>[d.id,exerciseCode(d.id)]))))"""
]))
temp = tempfile.TemporaryDirectory()
os.chdir(temp.name)
cpp='#include<bits/stdc++.h>\nusing namespace std;\n'
java='import java.util.*;\nclass Check {\n'
jc='public static void main(String[] args) {\n'
cc='int main(){\n'
def gen(x,j=False):
 if type(x) is list:
  t='int[][]' if x and isinstance(x[0],list) else 'int[]'
  return ('new '+t if j else 'vector<vector<int>>' if t=='int[][]' else 'vector<int>')+'{'+','.join(gen(v,j) for v in x)+'}'
 return json.dumps(x)
for key,r in p.items():
 j,py,c,js=r['code'];env={};exec(py,env);func=env['solve']
 args=json.loads(r['input'])
 if len(inspect.signature(func).parameters)==1:args=[args]
 expected=json.loads(r['expected'])
 j=j.split('class Solution {')[1].rsplit('}',1)[0]
 java+='static class T'+key+'{\n'+j+'}\n'
 cpp+='namespace T'+key+'{\n'+c.split('using namespace std;')[1]+'}\n'
 jc+='if (!Objects.deepEquals(T'+key+'.solve('+','.join(gen(x,True) for x in args)+'),'+gen(expected,True)+')) throw new Error("'+key+'");\n'
 cc+='{\n'
 for i,x in enumerate(args):cc+='auto arg'+str(i)+'='+gen(x)+';\n'
 cc+='if(T'+key+'::solve('+','.join('arg'+str(i) for i in range(len(args)))+') != '+gen(expected)+'){cerr<<"'+key+'";return 1;}\n}\n'
 actual=func(*args)
 assert actual==expected,(key,actual,expected)
print('Python passed',len(p))
matrix = [[1, 2, 3], [4, 5, 6]]
keys = [-1, 3, 7, 3, 11]
checks = {
    'transpose': (matrix, [[1, 4], [2, 5], [3, 6]]),
    'rotateMatrix': (matrix, [[4, 1], [5, 2], [6, 3]]),
    'spiral': (matrix, [1, 2, 3, 6, 5, 4]),
    'chainMap': (keys, [[3, 2], [11, 1], [-1, 1], [7, 1]]),
    'probeMap': (keys, [[-1, 1], [3, 2], [11, 1], [7, 1]]),
}
assert examples.keys() == checks.keys()
for name, (data, expected) in checks.items():
    java += 'static class Extra' + name + '{\n' + examples[name] + '}\n'
    jc += ('if (!Objects.deepEquals(Extra' + name + '.solve(' + gen(data, True) + '),'
           + gen(expected, True) + ')) throw new Error("' + name + '");\n')
jc += 'System.out.println("Exercise Java passed ' + str(len(checks)) + '");\n'
open('Check.java','w').write(java+jc+'System.out.println("Java passed '+str(len(p))+'");}}')
open('check.cpp','w').write(cpp+cc+'cout<<"C++ passed '+str(len(p))+'";}')

def execute(*args):
    subprocess.run(args,check=True,timeout=60)
if os.environ.get("ECJ_JAR"):
    execute("java","-jar",os.environ["ECJ_JAR"],"-17","-warn:none","Check.java")
else:
    execute("javac","Check.java")
execute("java","Check")
execute("g++","-std=c++17","check.cpp","-o","check")
execute("./check")
